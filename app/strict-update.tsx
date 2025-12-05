import { STORE_URLS, UPDATE_MODAL_I18N_KEYS } from "@/constants/AppConstants";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Image } from "expo-image";
import React from "react";
import { useTranslation } from "react-i18next";
import { Linking, Platform, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const StrictUpdateScreen = () => {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? "dark";
  const colors = Colors[colorScheme];

  const handleUpdatePress = () => {
    const storeUrl = Platform.OS === "ios" ? STORE_URLS.ios : STORE_URLS.android;
    Linking.openURL(storeUrl);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
      <View style={styles.content}>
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

        <Text style={[styles.subtitle, { color: colors.secondaryTextColor }]}>
          {t(UPDATE_MODAL_I18N_KEYS.subtitle)}
        </Text>

        <TouchableOpacity
          style={[styles.updateButton, { backgroundColor: colors.buttonBackgroundColor }]}
          onPress={handleUpdatePress}
          activeOpacity={0.8}
        >
          <Text style={[styles.updateButtonText, { color: colors.buttonTextColor }]}>
            {t(UPDATE_MODAL_I18N_KEYS.updateButton)}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  imageContainer: {
    width: 150,
    height: 150,
    marginBottom: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  updateImage: {
    width: "100%",
    height: "100%",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 16,
    textTransform: "uppercase",
  },
  subtitle: {
    fontSize: 18,
    textAlign: "center",
    marginBottom: 60,
    lineHeight: 24,
  },
  updateButton: {
    width: "100%",
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  updateButtonText: {
    fontSize: 18,
    fontWeight: "600",
    textTransform: "lowercase",
  },
});

export default StrictUpdateScreen;