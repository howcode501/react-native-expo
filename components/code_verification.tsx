import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Text, TextInput, View } from 'react-native';

export type CodeVerificationHandle = {
  reset: () => void;
};

export type CodeVerificationProps = {
  onCodeChange: (code: string) => void;
  length?: number;
  warning?: string;
  borderColor?: string;
};

export const CodeVerification = forwardRef<
  CodeVerificationHandle,
  CodeVerificationProps
>(({ onCodeChange, length = 4, warning, borderColor }, ref) => {
  const [values, setValues] = useState<string[]>(Array(length).fill(''));
  const inputsRef = useRef<(TextInput | null)[]>([]);
  const colorScheme = useColorScheme() ?? 'dark';

  const focusInput = (index: number) => {
    if (inputsRef.current[index]) inputsRef.current[index]?.focus();
  };

  const handleChange = (idx: number, value: string) => {
    // Handle pasted content (multiple digits)
    if (value.length > 1) {
      const pastedDigits = value.replace(/[^0-9]/g, '').slice(0, length);
      const newValues = Array(length).fill('');
      
      for (let i = 0; i < pastedDigits.length && i < length; i++) {
        newValues[i] = pastedDigits[i];
      }
      
      setValues(newValues);
      onCodeChange(newValues.join(''));
      
      // Focus on the next empty input or the last filled input
      const nextEmptyIndex = newValues.findIndex(val => val === '');
      if (nextEmptyIndex !== -1 && nextEmptyIndex < length) {
        focusInput(nextEmptyIndex);
      } else if (pastedDigits.length === length) {
        // All inputs filled, focus on last input
        focusInput(length - 1);
      }
      return;
    }

    // Handle single digit input
    if (!/^[0-9]?$/.test(value)) return;

    const newValues = [...values];
    newValues[idx] = value;
    setValues(newValues);
    onCodeChange(newValues.join(''));

    if (value && idx < length - 1) {
      focusInput(idx + 1);
    }
  };

  const handleKeyPress = (idx: number, e: any) => {
    if (e.nativeEvent.key === 'Backspace' && !values[idx] && idx > 0) {
      const newValues = [...values];
      newValues[idx - 1] = '';
      setValues(newValues);
      onCodeChange(newValues.join(''));
      focusInput(idx - 1);
    }
  };

  useImperativeHandle(
    ref,
    () => ({
      reset: () => {
        setValues(Array(length).fill(''));
        onCodeChange('');
        focusInput(0);
      },
    }),
    [length, onCodeChange],
  );

  return (
    <View style={{ alignItems: 'center', gap: 16 }}>
      <View style={{ flexDirection: 'row', gap: 16 }}>
        {values.map((val, idx) => (
          <TextInput
            key={idx}
            ref={(el) => {
              inputsRef.current[idx] = el;
            }}
            keyboardType="numeric"
            maxLength={length}
            value={val}
            onChangeText={(value) => handleChange(idx, value)}
            onKeyPress={(e) => handleKeyPress(idx, e)}
            style={{
              width: 60,
              height: 60,
              textAlign: 'center',
              fontSize: 32,
              borderRadius: 16,
              borderWidth: 2,
              borderColor:
                borderColor ?? Colors[colorScheme].disabledBorderColor,
              backgroundColor: Colors[colorScheme].boxBackgroundColor,
              color: Colors[colorScheme].textColor,
            }}
            autoFocus={idx === 0}
          />
        ))}
      </View>
      <Text
        style={{
          color: Colors[colorScheme].redColor,
          fontSize: 14,
          fontWeight: '400',
          letterSpacing: 0.25,
          textAlign: 'center',
        }}
      >
        {warning ?? ''}
      </Text>
    </View>
  );
});
