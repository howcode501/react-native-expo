import CameraIcon from "@/assets/svg/camera";
import ImageIcon from "@/assets/svg/image";
import { postTechReport } from "@/axios/services/settingsService";
import Button from "@/components/button";
import { ImageWithUploadProgress } from "@/components/ImageWithUploadProgress";
import SuccessCheckmarkAnimated from "@/components/success_checkmark_animated";
import { Colors } from "@/constants/Colors";
import { useEnhancedImagePicker } from "@/hooks/image/useEnhancedImagePicker";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useColorScheme } from "@/hooks/useColorScheme";
import { getMe } from "@/redux/slices/ProfileSlice/asyncthunk";
import { selectVisibleTechModal, setVisibleTechModal } from "@/redux/slices/SettingsSlice/SettingsSlice";
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AccountVerification() {
  const { t } = useTranslation();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const colorScheme = useColorScheme() ?? "dark";
  const colors = Colors[colorScheme];
  const insets = useSafeAreaInsets();

  const [loading, setLoading] = useState(false);
  const modalVisible = useAppSelector(selectVisibleTechModal);
  
  // Enhanced image picker hook
  const {
    imagesData,
    allImagesUploaded,
    uploadedS3Urls,
    isAnyImageUploading,
    pickImages,
    pickImageFromCamera,
    clearAllImages,
  } = useEnhancedImagePicker();
  // Handle image picking with enhanced picker
  const handlePickImages = async () => {
    await pickImages('photos');
  };

  // Handle camera capture with enhanced picker
  const handleTakePhoto = async () => {
    await pickImageFromCamera('photos');
  };

  // Submit verification with uploaded S3 URLs
  const handleSubmit = () => {
    if (!allImagesUploaded || uploadedS3Urls.length === 0) {
      return; // Don't submit if images aren't fully uploaded
    }

    setLoading(true);
    postTechReport({
      main_cause: "User Verification: check images",
      content: "User submitted images for account verification",
      images: uploadedS3Urls, // Use the uploaded S3 URLs directly
    })
      .then((res) => {
        dispatch(setVisibleTechModal(true));
        setLoading(false);
        setTimeout(() => {
          dispatch(getMe());
          dispatch(setVisibleTechModal(false));
          router.push('/(main)/(profile)/(settings)');
        }, 2000);
      })
      .catch((err) => {
        setLoading(false);
      });
  };

  // reupload -> reset state
  const handleReupload = () => {
    clearAllImages();
  };

  // Clear any existing images when this screen first loads (fresh start)
  useEffect(() => {
    clearAllImages();
  }, [clearAllImages]);

  // Cleanup images when component unmounts or loses focus
  useFocusEffect(
    useCallback(() => {
      return () => {
        // Clear images when navigating away from this screen
        clearAllImages();
      };
    }, [clearAllImages])
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.backgroundColor }}>
      <ScrollView
        style={{ flex: 1 }}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          padding: 16,
          gap: 16,
          paddingBottom: insets.bottom + 28,
        }}
      >
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <Text
            style={{
              color: colors.textColor,
              fontSize: 30,
              fontWeight: "500",
              letterSpacing: 0.5,
            }}
          >
            {t("settings.account_verification.upload")}
          </Text>
          <Text
            style={{
              color: colors.textColor,
              fontSize: 16,
              fontWeight: "400",
              letterSpacing: 0.5,
            }}
          >
            {t("settings.account_verification.text")}
          </Text>
        </View>

        {imagesData.length > 0 && (
          <FlatList
            data={imagesData}
            keyExtractor={(item, index) => `image-${index}-${item.uri}`}
            numColumns={2}
            scrollEnabled={false}
            columnWrapperStyle={{ justifyContent: "space-between" }}
            ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
            renderItem={({ item, index }) => (
              <Pressable
                style={{
                  flex: 1,
                  aspectRatio: 1,
                  borderRadius: 12,
                  marginHorizontal: 4,
                }}
                disabled={item.uploadState.isUploading}
              >
                <ImageWithUploadProgress
                  uri={item.uri}
                  uploadProgress={item.uploadState.progress}
                  isUploading={item.uploadState.isUploading}
                  isMultiple={imagesData.length > 1}
                  totalImages={imagesData.length}
                  maxHeight={200}
                  onRemove={() => {
                    // Note: removeImage function from enhanced picker
                    // We can implement this if needed
                  }}
                  style={{ 
                    width: '100%', 
                    height: '100%',
                    borderRadius: 12,
                  }}
                  useFixedSize={true}
                />
              </Pressable>
            )}
          />
        )}

        {imagesData.length === 0 && (
          <>
            <TouchableOpacity
              onPress={handlePickImages}
              style={{
                gap: 16,
                paddingVertical: 32,
                backgroundColor: colors.boxBackgroundColor,
                borderRadius: 32,
                borderWidth: 3,
                borderColor: "#E50914",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ImageIcon color={colors.textColor} />
              <Text
                style={{
                  color: colors.textColor,
                  fontSize: 16,
                  fontWeight: "500",
                  letterSpacing: 0.5,
                }}
              >
                {t("settings.account_verification.select")}
              </Text>
            </TouchableOpacity>

            <View
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                width: "100%",
                flexDirection: "row",
              }}
            >
              <View
                style={{
                  height: 1,
                  flexGrow: 1,
                  backgroundColor: colors.disabledTextColor,
                }}
              />
              <Text
                style={{ flexShrink: 0, minWidth: 1, color: colors.textColor }}
              >
                 {t("settings.account_verification.or")}
              </Text>
              <View
                style={{
                  height: 1,
                  flexGrow: 1,
                  backgroundColor: colors.disabledTextColor,
                }}
              />
            </View>

            <Button
              label={t("settings.account_verification.take_photo")}
              leftIcon={
                <CameraIcon
                  color={colors.buttonTextColor}
                  width={20}
                  height={20}
                />
              }
              onPress={handleTakePhoto}
            />
          </>
        )}

        {imagesData.length > 0 && (
          <View style={{ flex: 1, width: "100%", gap: 10 }}>
            <Button 
              label={t("button.submit")} 
              loading={loading}
              disabled={loading || isAnyImageUploading || !allImagesUploaded}
              onPress={handleSubmit} 
            />
            <Button 
              label={t("button.reupload")} 
              secondary 
              disabled={loading}
              onPress={handleReupload} 
            />
          </View>
        )}
      </ScrollView>

      {/* ✅ Modal */}
      <Modal
        transparent
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: colors.backgroundColor,
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            gap: 30,
          }}
        >
          <SuccessCheckmarkAnimated size={1} />
          <Text
            style={{
              color: colors.textColor,
              fontSize: 18,
              fontWeight: "400",
              letterSpacing: 0.5,
              textAlign: "center",
            }}
          >
            {t("settings.account_verification.success")}
          </Text>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
