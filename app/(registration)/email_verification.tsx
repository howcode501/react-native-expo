import {
  postConfirmSignUp,
  postSignUpEmail,
} from '@/axios/services/authService';
import {
  CodeVerification,
  CodeVerificationHandle,
} from '@/components/code_verification';
import { DidntReceiveCode } from '@/components/didnt_receive_code';
import { Colors } from '@/constants/Colors';
import { STORAGE } from '@/constants/keys/storage';
import { useColorScheme } from '@/hooks/useColorScheme';
import { saveTokenSecure } from '@/utils/secureStoreUtil';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, SafeAreaView, ScrollView, Text, View } from 'react-native';

export default function EmailVerification() {
  const colorScheme = useColorScheme() ?? 'dark';
  const [warning, setWarning] = useState('');
  const { t } = useTranslation();
  const params = useLocalSearchParams();
  const codeVerificationRef = useRef<CodeVerificationHandle>(null);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const triggerShake = () => {
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: 1,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -1,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 1,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 50,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleCodeChange = (code: string) => {
    if (code.length === 4) {
      postConfirmSignUp(code)
        .then((res) => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.push({
            pathname: '/(registration)/personal_information',
            params: {
              ...params,
              first_name: res.data.first_name,
              last_name: res.data.last_name,
            },
          });
        })
        .catch(() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          setWarning(t('email_verification_page.invalidCode'));
          triggerShake();
          codeVerificationRef.current?.reset();
        });
    }
  };

  const onResend = async () => {
    triggerShake();
    codeVerificationRef.current?.reset();
    try {
      postSignUpEmail({
        email: params.email as string,
      })
        .then((res: any) => {
          saveTokenSecure(STORAGE.secureToken, res?.data?.reg_session?.token);
        })
        .catch((err: any) => {});
    } catch (err: any) {
      setWarning(t('defaultError'));
    }
  };

  return (
    <SafeAreaView
      style={{ backgroundColor: Colors[colorScheme].backgroundColor, flex: 1 }}
    >
      <View
        style={{
          backgroundColor: Colors[colorScheme].backgroundColor,
          flex: 1,
        }}
      >
        <ScrollView
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: 100,
            paddingHorizontal: 16,
            paddingBottom: 16,
          }}
        >
          <View
            style={{
              width: '100%',
              gap: 24,
              alignItems: 'center',
            }}
          >
            <View style={{ gap: 10, width: '100%' }}>
              <Text
                style={{
                  color: Colors[colorScheme].textColor,
                  fontSize: 18,
                  fontWeight: '400',
                  lineHeight: 26,
                  letterSpacing: 0.5,
                  textAlign: 'center',
                }}
              >
                {t('email_verification_page.verifyEmailAddress')}
              </Text>
              <Text
                style={{
                  color: Colors[colorScheme].textColor,
                  fontSize: 14,
                  fontWeight: '400',
                  letterSpacing: 0.25,
                  textAlign: 'center',
                }}
              >
                {t(
                  'email_verification_page.aVerificationCodeHasBeenSentToYourEmailAddress',
                )}
              </Text>
            </View>
            <Animated.View
              style={{
                width: '100%',
                transform: [
                  {
                    translateX: shakeAnim.interpolate({
                      inputRange: [-1, 1],
                      outputRange: [-10, 10],
                    }),
                  },
                ],
              }}
            >
              <CodeVerification
                ref={codeVerificationRef}
                warning={warning}
                onCodeChange={handleCodeChange}
                borderColor={
                  warning
                    ? Colors[colorScheme].redColor
                    : Colors[colorScheme].disabledBorderColor
                }
              />
            </Animated.View>
            <DidntReceiveCode initialSeconds={60} onResend={onResend} />
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
