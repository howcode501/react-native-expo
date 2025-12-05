import Logo from '@/assets/svg/logo';
import { postLogin } from '@/axios/services/authService';


import { Button } from '@/components/button';
import DontYouHaveAnAccountYet from '@/components/dont_have_an_account_yet';
import ForgotPassword from '@/components/forgot_password';
import LanguageSelect, {
  LanguageSelectRef as LanguageSelectRefType,
} from "@/components/language_select";
import LanguageToggle from "@/components/language_toggle";
import TextInput from "@/components/text_input";

import { Colors } from '@/constants/Colors';
import { STORAGE } from '@/constants/keys/storage';
import { useAppDispatch } from '@/hooks/redux/useRedux';
import { useColorScheme } from '@/hooks/useColorScheme';
import { isMIUI, getMIUITouchStyle } from '@/utils/miuiUtils';

import { getFacultiesThunk } from '@/redux/slices/FacultySlice/asyncthunk';
import { getMixedFeedsThunk } from '@/redux/slices/feedSlice/asyncthunk';
import { getMe } from '@/redux/slices/ProfileSlice/asyncthunk';
import { PushNotificationService } from '@/utils/pushNotificationService';
import { saveTokenSecure } from '@/utils/secureStoreUtil';
import { useEffect, useRef, useState } from 'react';

import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, Text, View } from "react-native";

export default function Index() {
  const colorScheme = useColorScheme() ?? 'dark';
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [warning, setWarning] = useState('');
  const [loadingMessage, setLoadingMessage] = useState('');
  const languageSelectRef = useRef<LanguageSelectRefType>(null);
  const [loading, setLoading] = useState(false);
  const { t, i18n } = useTranslation();

  const openLanguageSelect = () => {
    if (
      languageSelectRef.current &&
      typeof languageSelectRef.current.open === 'function'
    ) {
      languageSelectRef.current.open();
    }
  };

  useEffect(() => {
    dispatch(getFacultiesThunk(i18n.language));
  }, []);

  // MIUI debugging and initialization
  useEffect(() => {
    if (Platform.OS === 'android') {
    }
  }, []);

  const handleLogin = async () => {
    try {
      setLoading(true);
      setLoadingMessage('Signing you in...');
      
      const loginResponse = await postLogin({ email, password });
      
      setLoadingMessage('Saving credentials...');
      // Save tokens immediately after successful login
      await saveTokenSecure(STORAGE.secureAccessToken, loginResponse?.data?.access);
      await saveTokenSecure(STORAGE.secureRefreshToken, loginResponse?.data?.refresh);
      
      setLoadingMessage('Loading your feed...');
      // Preload essential data before navigation
      // This ensures the feed screen has data ready when it loads
      await Promise.all([
        dispatch(getMe()).unwrap(), // Get user profile
        dispatch(getMixedFeedsThunk(null)).unwrap(), // Preload feed data
      ]);

      // Initialize push notifications after successful login
      setLoadingMessage('Setting up notifications...');
      PushNotificationService.initialize().catch(() => {
        // Handle initialization error silently
      });
      
      setWarning('');
      setLoadingMessage('');
      setLoading(false);
      
      // Navigate to feed screen - data is already loaded!
      router.replace({
        pathname: "../(main)/(home)/feed",
      });
      
    } catch (err: any) {
      // Check if it's a 401 unauthorized error (wrong credentials)
      if (err?.response?.status === 401) {
        setWarning(t('login_page.wrongEmailOrPassword'));
      } else {
        setWarning(t(err?.response?.data?.message || err?.message || 'defaultError'));
      }
      setLoadingMessage('');
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={{ 
        backgroundColor: Colors[colorScheme].backgroundColor, 
        flex: 1,
        // MIUI fixes
        ...(Platform.OS === 'android' && {
          zIndex: 1000,
          elevation: 1000,
        })
      }}
    >
        <KeyboardAvoidingView 
          behavior="padding" 
          style={{ 
            flex: 1,
            // MIUI fixes
            ...getMIUITouchStyle(),
          }}
        >
            <View
            style={{
                backgroundColor: Colors[colorScheme].backgroundColor,
                flex: 1,
                // MIUI fixes
                ...(Platform.OS === 'android' && {
                  zIndex: 1000,
                  elevation: 1000,
                })
            }}
            >
            <ScrollView
                automaticallyAdjustKeyboardInsets
                contentContainerStyle={{
                    flexGrow: 1,
                    justifyContent: "center",
                    alignItems: "center",
                    padding: 16,
                }}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="interactive"
                // MIUI touch fixes
                {...(Platform.OS === 'android' && {
                  scrollEnabled: true,
                  removeClippedSubviews: false,
                })}
            >
                <View style={{ width: "100%", alignItems: "flex-end", marginTop: Platform.OS === "android" ? 16 : -16 }}>
                    <LanguageToggle onPress={openLanguageSelect} />
                </View>
                <View
                    style={{
                    width: "100%",
                    flexGrow: 1,
                    gap: 16,
                    alignItems: "center",
                    justifyContent: "center",
                    }}
                >
                    <View
                    style={{
                        width: "100%",
                        gap: 20,
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                    >
                    <Logo color={Colors[colorScheme].textColor} />
                    <Text
                        style={{
                        color: Colors[colorScheme].textColor,
                        fontWeight: "600",
                        fontSize: 24,
                        width: "100%",
                        textAlign: "center",
                        }}
                    >
                        {t("login_page.welcomeBack")}
                    </Text>
                    <Text
                        style={{
                        color: Colors[colorScheme].textColor,
                        fontWeight: "400",
                        fontSize: 14,
                        width: "100%",
                        letterSpacing: 0.25,
                        textAlign: "center",
                        }}
                    >
                        {t("login_page.description")}
                    </Text>
                    <TextInput
                        label={t("login_page.usernameOrEmail")}
                        value={email}
                        onChangeText={setEmail}
                        type="text"
                        placeholder={t("login_page.usernameOrEmailPlaceholder")}
                    />
                    <TextInput
                        label={t("login_page.password")}
                        value={password}
                        onChangeText={setPassword}
                        warning={warning}
                        type="password"
                        placeholder={t("login_page.passwordPlaceholder")}
                    />
                    <Button
                        loading={loading}
                        label={loading && loadingMessage ? loadingMessage : t("login_page.login")}
                        onPress={() => {
                          handleLogin();
                        }}

                    />
                    <DontYouHaveAnAccountYet />
                    </View>
                    <ForgotPassword />
                </View>
            </ScrollView>
        </View>
      </KeyboardAvoidingView>
      <LanguageSelect ref={languageSelectRef} />
    </SafeAreaView>
  );
}
