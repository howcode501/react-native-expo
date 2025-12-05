import MessageSendIcon from "@/assets/svg/message-send";
import RemoveMediaIcon from "@/assets/svg/remove-media-icon";
import { postAnswerReplay } from "@/axios/services/feedService";
import { Colors } from "@/constants/Colors";
import { useImagePicker } from "@/hooks/image/useImagePicker";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useSearchSequencing } from "@/hooks/search/useSearchSequencing";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  selectBottomSheetsAnswerReplaySheet,
  setAnswerReplayBottomSheet,
} from "@/redux/slices/bottomSheetsSlice/BottomSheetsSlice";
import {
  setAddAnswerReply
} from "@/redux/slices/feedSlice/FeedSlice";
import {
  removeImage,
  selectImages,
  selectImagesSizes
} from "@/redux/slices/imageSlice/ImageSlice";
import { searchUserMention } from '@/redux/slices/SearchSlice/asyncThunk';
import { selectSearchResult } from '@/redux/slices/SearchSlice/SearchSlice';
import { SmartImageAvatar } from "@/utils/imageUtils/smartImageAvatar";
import { SmartImageSmall } from "@/utils/imageUtils/smartImageSmall";
import { SmartImageUtil } from "@/utils/imageUtils/smartImageUtil";
import { validateCommentText } from '@/utils/textValidation';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetTextInput,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import {
  useCallback,
  useEffect,
  useRef,
  useState
} from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export interface SuggestedProfile {
  avatar_url: string;
  full_name: string;
  nickname: string;
}

export const AnswerReplayBottomSheet = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  
  // Universal search sequencing for mentions
  const { searchWithSequencing } = useSearchSequencing({
    searchAction: searchUserMention,
    minQueryLength: 1
  });
  
  const sheetRef = useRef<BottomSheet>(null);
  const colorScheme = useColorScheme() ?? "dark";
  const insets = useSafeAreaInsets();
  const [reply, setReply] = useState<string>("");
  const { pickImage, uploadImages } = useImagePicker();
  const selectedImages = useAppSelector(selectImages);
  const imagesSizes = useAppSelector(selectImagesSizes);
  const [mentionFilter, setMentionFilter] = useState<string>("");
  const [showMentions, setShowMentions] = useState<boolean>(false);
  const [sendingLoading, setSendingLoading] = useState<boolean>(false);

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

  const answerReplaySheet = useAppSelector(selectBottomSheetsAnswerReplaySheet);
 
  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        onPress={() =>
          dispatch(setAnswerReplayBottomSheet({ data: null, isOpen: false }))
        }
        animatedIndex={props.animatedIndex}
        animatedPosition={props.animatedPosition}
        style={{ backgroundColor: "rgba(0, 0, 0, 0.2)", flex: 1 }}
      />
    ),
    [],
  );

  const handleReplyChange = (text: string) => {
    const processedText = validateCommentText(text, reply);
    setReply(processedText);

    const atIndex = processedText.lastIndexOf("@");
    if (atIndex !== -1) {
      const afterAt = processedText.slice(atIndex + 1);
      const beforeAt = processedText.slice(0, atIndex);

      const hasSpaceAfterAt = afterAt.includes(" ");

      if (!hasSpaceAfterAt) {
        setShowMentions(true);
        setMentionFilter(afterAt.toLowerCase());
        // Real-time search - dispatch immediately for any character after @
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
    const atIndex = reply.lastIndexOf("@");
    if (atIndex !== -1) {
      const beforeAt = reply.slice(0, atIndex);
      const newReply = beforeAt + "@" + profile.nickname + " ";
      setReply(newReply);
      setShowMentions(false);
      setMentionFilter("");
    }
  };

  const handleSendReply = useCallback(() => {
    if (!reply.trim()) return;

    setSendingLoading(true);

    postAnswerReplay({
      answer: answerReplaySheet.data?.id,
      content: reply.trim(),
      images: selectedImages,
    })
      .then((res) => {
        setSendingLoading(false);
        setReply("");
        dispatch(setAnswerReplayBottomSheet({ data: null, isOpen: false }));
        dispatch(
          setAddAnswerReply({
            answerId: +answerReplaySheet.data?.id, // Convert string to number
            reply: res.data,
          }),
        );
      })
      .catch((err) => {
        setSendingLoading(false);
      });
  }, [reply, selectedImages, answerReplaySheet.data?.id, dispatch]);

  useEffect(() => {
    if (answerReplaySheet.isOpen) {
      sheetRef.current?.expand();
    } else {
      sheetRef.current?.close();
    }
  }, [answerReplaySheet.isOpen]);

  return (
    <BottomSheet
      ref={sheetRef}
      enableDynamicSizing={true}
      enablePanDownToClose={true}
      detached={true}
      index={-1}
      onClose={() =>
        dispatch(setAnswerReplayBottomSheet({ data: null, isOpen: false }))
      }
      handleIndicatorStyle={{ backgroundColor: Colors[colorScheme].textColor }}
      backgroundStyle={{
        backgroundColor: Colors[colorScheme].backgroundColor,
      }}
      containerStyle={{
        maxWidth: 768,
        marginHorizontal: "auto",
        width: "100%",
        zIndex: 10000,
        marginTop: insets.top,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.18,
        shadowRadius: 12,
        elevation: 8,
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
        {answerReplaySheet.data && (
          <>
            <View style={{ width: "100%", gap: 10 }}>
              <View
                style={{
                  width: "100%",
                  gap: 6,
                  alignItems: "center",
                  flexDirection: "row",
                }}
              >
                <SmartImageSmall imgKey={answerReplaySheet.data.created_by?.avatar || ""} />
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
                  {`${answerReplaySheet.data.created_by?.first_name || ""} ${answerReplaySheet.data.created_by?.last_name || ""}`.trim() ||
                    answerReplaySheet.data.created_by?.username ||
                     t('unknown_user')}
                </Text>
              </View>
            </View>
            <View>
              <Text
                style={{
                  width: "100%",
                  fontSize: 14,
                  letterSpacing: 0.5,
                  color: Colors[colorScheme].textColor,
                }}
              >
                {answerReplaySheet.data.content}
              </Text>
            </View>
          </>
        )}



        <View
          style={{
            backgroundColor: Colors[colorScheme].boxBackgroundColor,
            borderRadius: 22,
            paddingHorizontal: 24,
            width: "100%",
            paddingVertical: 10,
            flexDirection: "column",
            gap: 6,
          }}
        >
          {selectedImages.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingVertical: 10 }}
            >
              {selectedImages.map((uri: string, index: number) => (
                <View key={uri} style={{ position: "relative" }}>
                  <SmartImageUtil
                    imgKey={uri}
                    borderRadius={12}
                    width={100}
                    height={70}
                    onLoad={() => {}}
                    onError={() => {}}
                    style={{}}
                  />
                  <TouchableOpacity
                    onPress={() => dispatch(removeImage({ index }))}
                    style={{
                      position: "absolute",
                      top: -10,
                      right: -10,
                      borderRadius: 10,
                      width: 20,
                      height: 20,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <RemoveMediaIcon
                      width={16}
                      height={16}
                      color={Colors[colorScheme].textColor}
                    />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}
          {showMentions && (
            <ScrollView
              contentContainerStyle={{ gap: 10, paddingBottom: 10 }}
              style={{ maxHeight: 150 }}
              keyboardShouldPersistTaps="handled"
            >
              {filteredProfiles.map((profile, index) => (
                <Pressable
                  key={index}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    padding: 8,
                    backgroundColor: Colors[colorScheme].backgroundColor,
                    borderRadius: 8,
                  }}
                  onPress={() => handleMentionSelect(profile)}
                >
                  <SmartImageAvatar imgKey={profile.avatar_url} />
                  <View style={{ flex: 1 }}>
                    <Text
                      numberOfLines={1}
                      style={{
                        color: Colors[colorScheme].textColor,
                        fontWeight: "400",
                        fontSize: 14,
                      }}
                    >
                      {profile.full_name}{" "}
                      <Text
                        style={{
                          color: Colors[colorScheme].secondaryTextColor,
                        }}
                      >
                        @{profile.nickname}
                      </Text>
                    </Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          )}
          <View
            style={{
              flexDirection: "row",
              alignItems: "flex-end",
              width: "100%",
            }}
          >
            <BottomSheetTextInput
              value={reply}
              onChangeText={handleReplyChange}
              style={{
                flex: 1,
                color: Colors[colorScheme].textColor,
                fontSize: 12,
                fontWeight: "400",
                letterSpacing: 0.4,
                paddingVertical: 6,
                textAlignVertical: "center",
              }}
              placeholder={t("answers_bottom_sheet.typeReply")}
              placeholderTextColor="#BDBDBD"
              selectionColor={Colors[colorScheme].textColor}
              multiline={true}
            />
            {!sendingLoading ? (
              <TouchableOpacity
                style={{ marginLeft: 16 }}
                onPress={handleSendReply}
              >
                <MessageSendIcon color={Colors[colorScheme].textColor} />
              </TouchableOpacity>
            ) : (
              <ActivityIndicator color={Colors[colorScheme].textColor} />
            )}
          </View>
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
};

export default AnswerReplayBottomSheet;