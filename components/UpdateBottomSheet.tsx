import { STORE_URLS, UPDATE_MODAL_I18N_KEYS } from "@/constants/AppConstants";
import { Colors } from "@/constants/Colors";
import { useUpdateContext } from "@/contexts/UpdateContext";
import { useColorScheme } from "@/hooks/useColorScheme";
import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import { Image } from "expo-image";
import React from "react";
import { useTranslation } from "react-i18next";
import { Linking, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const UpdateBottomSheet = React.forwardRef<BottomSheetModal, {}>(
  (_, ref) => {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? "dark";
  const colors = Colors[colorScheme];
  const { strictUpdate, setShouldShowUpdate } = useUpdateContext();

  const handleUpdatePress = () => {
    const storeUrl = Platform.OS === "ios" ? STORE_URLS.ios : STORE_URLS.android;
    Linking.openURL(storeUrl);
  };

  const handleNotNowPress = () => {
    if (!strictUpdate) {
      setShouldShowUpdate(false);
      // @ts-ignore - ref is properly typed
      ref?.current?.dismiss();
    }
  };

  const handleClose = () => {
    setShouldShowUpdate(false);
  };

  const snapPoints = React.useMemo(() => [strictUpdate ? "50%" : "60%"], [strictUpdate]);

  return (
    <BottomSheetModal
      ref={ref}
      snapPoints={snapPoints}
      enablePanDownToClose={!strictUpdate}
      enableDismissOnClose={!strictUpdate}
      onDismiss={handleClose}
      backgroundStyle={{
        backgroundColor: colors.backgroundColor,
      }}
      handleIndicatorStyle={{
        backgroundColor: colors.textColor,
        display: strictUpdate ? "none" : "flex",
      }}
      containerStyle={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
        elevation: 5,
      }}
    >
      <BottomSheetView style={[styles.contentContainer, { backgroundColor: colors.backgroundColor }]}>
        <View style={styles.imageContainer}>
          <Image
            source={require("@/assets/images/preview_frame.png")}
            style={styles.updateImage}
            contentFit="contain"
          />
        </View>

        <Text style={[styles.title, { color: colors.textColor }]}>
          {t(UPDATE_MODAL_I18N_KEYS.title)}
        </Text>

        <Text style={[styles.subtitle, { color: colors.textColor }]}>
          {t(UPDATE_MODAL_I18N_KEYS.subtitle)}
        </Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.updateButton, { backgroundColor: colors.buttonBackgroundColor }]}
            onPress={handleUpdatePress}
            activeOpacity={0.8}
          >
            <Text style={[styles.updateButtonText, { color: colors.buttonTextColor }]}>
              {t(UPDATE_MODAL_I18N_KEYS.updateButton)}
            </Text>
          </TouchableOpacity>

          {!strictUpdate && (
            <TouchableOpacity
              style={[styles.notNowButton, { borderColor: colors.secondaryTextColor }]}
              onPress={handleNotNowPress}
              activeOpacity={0.8}
            >
              <Text style={[styles.notNowButtonText, { color: colors.textColor }]}>
                {t(UPDATE_MODAL_I18N_KEYS.notNowButton)}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
});

UpdateBottomSheet.displayName = "UpdateBottomSheet";

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 20,
  },
  imageContainer: {
    width: 140,
    height: 140,
    marginBottom: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  updateImage: {
    width: "100%",
    height: "100%",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 15,
    textTransform: "uppercase",
    lineHeight: 24,
  },
  subtitle: {
    fontSize: 17,
    textAlign: "center",
    marginBottom: 50,
    opacity: 0.8,
    lineHeight: 22,
  },
  buttonContainer: {
    width: "100%",
    gap: 16,
  },
  updateButton: {
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  updateButtonText: {
    fontSize: 16,
    fontWeight: "600",
    textTransform: "lowercase",
  },
  notNowButton: {
    paddingVertical: 16,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  notNowButtonText: {
    fontSize: 16,
    fontWeight: "400",
  },
});

export default UpdateBottomSheet;