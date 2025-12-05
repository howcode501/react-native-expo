import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, TouchableOpacity, View } from 'react-native';

export type DidntReceiveCodeProps = {
  initialSeconds?: number;
  onResend?: () => void;
};

export function DidntReceiveCode({
  initialSeconds = 60,
  onResend,
}: DidntReceiveCodeProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(initialSeconds);
  const isTimerActive = secondsLeft > 0;
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();

  useEffect(() => {
    if (!isTimerActive) return;
    const interval = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerActive]);

  const handleResend = useCallback(() => {
    if (isTimerActive) return;
    setSecondsLeft(initialSeconds);
    if (onResend) onResend();
  }, [isTimerActive, initialSeconds, onResend]);

  return (
    <View style={{ alignItems: 'center', gap: 10 }}>
      <Text
        style={{
          color: Colors[colorScheme].textColor,
          fontSize: 14,
          fontWeight: '400',
          letterSpacing: 0.25,
          textAlign: 'center',
        }}
      >
        {t('email_verification_page.didNotReceiveCode')}
      </Text>
      <TouchableOpacity
        onPress={handleResend}
        disabled={isTimerActive}
        activeOpacity={0.7}
      >
        <Text
          style={{
            color: Colors[colorScheme].textColor,
            fontSize: 14,
            fontWeight: '400',
            letterSpacing: 0.25,
            textAlign: 'center',
            textDecorationLine: isTimerActive ? 'underline' : 'none',
          }}
        >
          {isTimerActive
            ? `${t('email_verification_page.resendVerificationCode')} (${secondsLeft}s)`
            : t('email_verification_page.resendVerificationCode')}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
