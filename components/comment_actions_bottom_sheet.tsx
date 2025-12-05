import DeleteOutlinedIcon from "@/assets/svg/delete_outlined";
import PostEditIcon from "@/assets/svg/post-edit-icon";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { forwardRef, useCallback, useImperativeHandle, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";

export interface CommentActionsBottomSheetRef {
  open: (data: { commentId: string; replyId?: string; content: string; type: 'comment' | 'reply' }) => void;
  close: () => void;
}

interface CommentActionsBottomSheetProps {
  onEdit: (data: { commentId: string; replyId?: string; content: string; type: 'comment' | 'reply' }) => void;
  onDelete: (data: { commentId: string; replyId?: string; type: 'comment' | 'reply' }) => void;
}

const CommentActionsBottomSheet = forwardRef<
  CommentActionsBottomSheetRef,
  CommentActionsBottomSheetProps
>(({ onEdit, onDelete }, ref) => {
  const { t } = useTranslation();
  const sheetRef = useRef<BottomSheet>(null);
  const colorScheme = useColorScheme() ?? "dark";
  const [currentData, setCurrentData] = useState<{ commentId: string; replyId?: string; content: string; type: 'comment' | 'reply' } | null>(null);

  // Helper function to check if content contains GIF or is empty
  const hasGifContent = (content: string): boolean => {
    return !content || content?.includes('<~comment_gif~>') || false;
  };

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
        pressBehavior="close"
      />
    ),
    []
  );

  const handleEdit = () => {
    if (currentData) {
      onEdit(currentData);
      sheetRef.current?.close();
    }
  };

  const handleDelete = () => {
    if (currentData) {
      onDelete(currentData);
      sheetRef.current?.close();
    }
  };

  useImperativeHandle(ref, () => ({
    open: (data) => {
      setCurrentData(data);
      sheetRef.current?.snapToIndex(0);
    },
    close: () => sheetRef.current?.close(),
  }));

  return (
    <BottomSheet
      ref={sheetRef}
      enableDynamicSizing
      enablePanDownToClose={true}
      index={-1}
      handleIndicatorStyle={{ backgroundColor: Colors[colorScheme].textColor }}
      backgroundStyle={{
        backgroundColor: Colors[colorScheme].backgroundColor,
      }}
      backdropComponent={renderBackdrop}
    >
      <BottomSheetView
        style={{
          padding: 20,
          paddingBottom: 40,
        }}
      >
        <View style={{ gap: 20 }}>
          {/* Only show Edit option if content is NOT a GIF */}
          {!hasGifContent(currentData?.content || '') && (
            <TouchableOpacity
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 16,
                paddingVertical: 12,
              }}
              onPress={handleEdit}
            >
              <PostEditIcon color={Colors[colorScheme].textColor} />
              <Text
                style={{
                  color: Colors[colorScheme].textColor,
                  fontSize: 16,
                  fontWeight: "400",
                }}
              >
                {t("comment_actions.edit")}
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 16,
              paddingVertical: 12,
            }}
            onPress={handleDelete}
          >
            <DeleteOutlinedIcon color="#E50914" />
            <Text
              style={{
                color: "#E50914",
                fontSize: 16,
                fontWeight: "400",
              }}
            >
              {t("comment_actions.delete")}
            </Text>
          </TouchableOpacity>
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
});

export default CommentActionsBottomSheet;
