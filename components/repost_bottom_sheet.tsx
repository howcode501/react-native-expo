import { postRepost } from "@/axios/services/feedService";
import { Colors } from "@/constants/Colors";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useSearchSequencing } from "@/hooks/search/useSearchSequencing";
import { useColorScheme } from "@/hooks/useColorScheme";
import { updateRepostContent } from "@/redux/slices/feedSlice/FeedSlice";
import { editRepostThunk } from "@/redux/slices/postsSlice/asyncThunk";
import { selectUser, updateMyProfileRepostContent } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { searchUserMention } from '@/redux/slices/SearchSlice/asyncThunk';
import { selectSearchResult } from '@/redux/slices/SearchSlice/SearchSlice';
import { updateSavedRepostContent } from "@/redux/slices/SettingsSlice/SettingsSlice";
import { SmartImageAvatar } from '@/utils/imageUtils/smartImageAvatar';
import { validateRepostText } from '@/utils/textValidation';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetTextInput,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, Pressable, Text, View, Platform } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SuggestedProfile } from "./answers_bottom_sheet";
import Button from "./button";
import * as Device from 'expo-device';

interface RepostBottomSheetProps {
  post: any;
  type: string;
  from?: string;
}

export interface RepostBottomSheetRef {
  open: () => void;
  close: () => void;
}

const RepostBottomSheet = forwardRef<
  RepostBottomSheetRef,
  RepostBottomSheetProps
>(({ post, type, from }, ref) => {
  const { t } = useTranslation();
  const sheetRef = useRef<BottomSheet>(null);
  const colorScheme = useColorScheme() ?? "dark";
  const insets = useSafeAreaInsets();
  const [content, setContent] = useState<string>(
    type === "edit" ? post?.content || "" : "",
  );
  const [showMentions, setShowMentions] = useState<boolean>(false);
  const [mentionFilter, setMentionFilter] = useState<string>("");
  const user = useAppSelector(selectUser);
  const dispatch = useAppDispatch();

  // Universal search sequencing for mentions
  const { searchWithSequencing, requestCompleted } = useSearchSequencing({
    searchAction: searchUserMention,
    minQueryLength: 1
  });

  // For mentions functionality
  const searchResults = useAppSelector(selectSearchResult);
  const filteredProfiles: SuggestedProfile[] = showMentions
    ? searchResults
      .slice(0, 5)
      .map((user: any) => ({
        avatar_url: user.avatar || user.profile_picture || '',
        full_name: `${user.first_name || ''} ${user.last_name || ''}`.trim(),
        nickname: user.username || ''
      }))
    : [];

  useEffect(() => {
    if (type === "edit") {
      setContent(post?.content || "");
    } else {
      setContent("");
    }
  }, [post, type]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => {
      return (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={1}
          opacity={1}
          style={{ zIndex: 100 }}
          pressBehavior="close"
        />
      );
    },
    []
  );

  useImperativeHandle(ref, () => ({
    open: () => sheetRef.current?.snapToIndex(0),
    close: () => {
      Keyboard.dismiss();
      sheetRef.current?.close();
    },
  }));

  const handleContentChange = (text: string) => {
    const processedText = validateRepostText(text, content);
    setContent(processedText);

    const atIndex = processedText.lastIndexOf("@");
    if (atIndex !== -1) {
      const afterAt = processedText.slice(atIndex + 1);
      const hasSpaceAfterAt = afterAt.includes(" ");

      if (!hasSpaceAfterAt) {
        setShowMentions(true);
        setMentionFilter(afterAt.toLowerCase());
        // Use sequenced search instead of direct dispatch
        searchWithSequencing(afterAt);
      } else {
        setShowMentions(false);
        setMentionFilter("");
        searchWithSequencing(null); // Clear search state
      }
    } else {
      setShowMentions(false);
      setMentionFilter("");
      searchWithSequencing(null); // Clear search state
    }
  };

  const handleMentionSelect = (profile: SuggestedProfile) => {
    const atIndex = content.lastIndexOf("@");
    if (atIndex !== -1) {
      const beforeAt = content.slice(0, atIndex);
      const newComment = beforeAt + "@" + profile.nickname + " ";
      setContent(newComment);
      setShowMentions(false);
      setMentionFilter("");
    }
  };

  const onRepost = () => {
    postRepost({
      feed_obj_id: post.id,
      feed_obj_type: post.feed_type,
      content: content,
      region: Number(`${user?.edu_info.id?.toString().slice(0, 3)}0000`),
    }).then(() => {
      Keyboard.dismiss();
      sheetRef.current?.close();
    });
  };

  const handleEdit = () => {
    // Update the appropriate Redux state based on where this edit is coming from
    if (from === "myProfile") {
      dispatch(updateMyProfileRepostContent({ repostId: post.id, content }));
    } else if (from === "savedPublications") {
      dispatch(updateSavedRepostContent({ repostId: post.id, content }));
    } else {
      dispatch(updateRepostContent({ repostId: post.id, content }));
    }

    dispatch(
      editRepostThunk({
        id: post.id,
        feed_obj_type: post.feed_obj_type,
        feed_obj_id: post.feed_obj_id,
        content,
        region: post.region,
      }),
    );

    Keyboard.dismiss();
    sheetRef.current?.close();
  };

  return (
    <BottomSheet
      ref={sheetRef}
      enableDynamicSizing={true}
      enablePanDownToClose={true}
      detached={true}
      index={-1}
      handleIndicatorStyle={{ backgroundColor: Colors[colorScheme].textColor }}
      backgroundStyle={{
        backgroundColor: Colors[colorScheme].backgroundColor,
        alignContent: "center",
        justifyContent: "center",
      }}
      containerStyle={{
        maxWidth: 768,
        marginHorizontal: "auto",
        width: "100%",
        zIndex: 10000,
        marginTop: insets.top,
      }}
      backdropComponent={renderBackdrop}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
    >
      <BottomSheetView
        style={{
          width: "100%",
          paddingTop: 8,
          paddingHorizontal: 8,
          paddingBottom: insets.bottom,
          gap: 12,
        }}
      >
        {type !== "edit" && (
          <>
            <View style={{ width: "100%", gap: 10 }}>
              {post?.feed_type !== "conf" && (
                <View
                  style={{
                    width: "100%",
                    gap: 6,
                    alignItems: "center",
                    flexDirection: "row",
                  }}
                >
                  <SmartImageAvatar imgKey={post?.created_by?.avatar} />
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={{
                      flexGrow: 1,
                      flexShrink: 1,
                      minWidth: 0,
                      fontSize: 14,
                      letterSpacing: 0.5,
                      fontWeight: "500",
                      color: Colors[colorScheme].textColor,
                    }}
                  >
                    {`${post?.created_by?.first_name || ""} ${post?.created_by?.last_name || ""
                      }`.trim() || post?.creator}
                  </Text>
                </View>
              )}
            </View>
            <View>
              <Text
                numberOfLines={5}
                ellipsizeMode="tail"
                style={{
                  width: "100%",
                  fontSize: 14,
                  letterSpacing: 0.5,
                  color: Colors[colorScheme].textColor,
                }}
              >
                {post?.content}
              </Text>
            </View>
          </>
        )}
        <View
          style={{
            backgroundColor: Colors[colorScheme].boxBackgroundColor,
            borderRadius: 12,
          }}
        >
          <BottomSheetTextInput
            value={content}
            onChangeText={handleContentChange}
            style={{
              color: Colors[colorScheme].textColor,
              fontSize: 14,
              fontWeight: "400",
              letterSpacing: 0.4,
              paddingVertical: 10,
              paddingHorizontal: 12,
              minHeight: 50,
              textAlignVertical: "top",
              backgroundColor: Colors[colorScheme].boxBackgroundColor,
              borderRadius: 12,
            }}
            placeholder={t("content")}
            placeholderTextColor="#BDBDBD"
            selectionColor={Colors[colorScheme].textColor}
            multiline={true}
          />
        </View>

        {showMentions && (
          <View
            style={{
              width: "100%",
              maxHeight: 200,
              backgroundColor: Colors[colorScheme].boxBackgroundColor,
              borderRadius: 12,
              padding: 8,
            }}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="none"
              contentContainerStyle={{
                gap: 10,
              }}
              style={{ width: "100%" }}
            >
              {filteredProfiles.map((profile, index) => (
                <Pressable
                  key={`mention-${profile.nickname}-${index}`}
                  style={{
                    width: "100%",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    padding: 8,
                  }}
                  onPress={() => handleMentionSelect(profile)}
                >
                  <SmartImageAvatar imgKey={profile.avatar_url} />
                  <View
                    style={{
                      flex: 1,
                      height: "100%",
                      alignItems: "center",
                      gap: 10,
                      flexDirection: "row",
                    }}
                  >
                    <Text
                      numberOfLines={1}
                      style={{
                        color: Colors[colorScheme].textColor,
                        fontWeight: 400,
                        fontSize: 14,
                        letterSpacing: 0.5,
                      }}
                    >
                      {profile.full_name}{" "}
                      <Text
                        numberOfLines={1}
                        style={{
                          color: Colors[colorScheme].secondaryTextColor,
                          letterSpacing: 0.5,
                        }}
                      >
                        @{profile.nickname}
                      </Text>
                    </Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        <Button
          onPress={type === "edit" ? handleEdit : onRepost}
          label={type === "edit" ? t("save") : t("repost")}
        />
      </BottomSheetView>
    </BottomSheet>
  );
});

export default RepostBottomSheet;
