import Checkmark from '@/assets/svg/checkmark';
import Eye from '@/assets/svg/eye';
import EyeClosed from '@/assets/svg/eye_closed';
import Warning from '@/assets/svg/warning';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React, { useState } from 'react';
import {
  TextInput as RNTextInput,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface TextInputProps {
    label?: string;
    type?: 'text' | 'password';
    placeholder?: string;
    value?: string;
    warning?: string;
    success?: string;
    disabled?: boolean;
    multiline?: boolean;
    textInputHeight?: number,
    onChangeText?: (value: string) => void;
    onFocus?: () => void;
    onBlur?: () => void;
    height?: number;
    width?: number;
    autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters' | undefined
}

const TextInput: React.FC<TextInputProps> = ({
                                                 label,
                                                 type = 'text',
                                                 placeholder,
                                                 value,
                                                 warning = '',
                                                 success = '',
                                                 onChangeText,
                                                 onBlur,
                                                 disabled,
                                                 height,
                                                 multiline,
                                                 onFocus,
                                                 textInputHeight,
                                                 width = 480,
                                                 autoCapitalize="none"
                                             }) => {
    const [showPassword, setShowPassword] = useState(false);
    const colorScheme = useColorScheme() ?? 'dark';

  const handleInputChange = (text: string) => {
    if (onChangeText) {
      onChangeText(text);
    }
  };

  return (
    <View style={{ width, maxWidth: '100%', gap: 8, height }}>
      {label && (
        <Text
          numberOfLines={1}
          style={{
            fontSize: 12,
            fontWeight: '600',
            color: disabled
              ? Colors[colorScheme].disabledTextColor
              : Colors[colorScheme].secondaryTextColor,
          }}
        >
          {label}
        </Text>
      )}

      <View
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          justifyContent: 'space-between',
          backgroundColor: disabled
            ? Colors[colorScheme].disabledBackgroundColor
            : Colors[colorScheme].boxBackgroundColor,
          paddingHorizontal: 16,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: disabled
            ? Colors[colorScheme].disabledBorderColor
            : warning && warning.length > 0
              ? Colors[colorScheme].redColor
              : success && success.length > 0
                ? Colors[colorScheme].greenColor
                : Colors[colorScheme].boxBackgroundColor,
        }}
      >
        <RNTextInput
          autoCapitalize={autoCapitalize}
          onBlur={onBlur}
          secureTextEntry={type === 'password' && !showPassword}
          placeholder={placeholder}
          editable={!disabled}
          value={value}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          onFocus={onFocus}
          onChangeText={handleInputChange}
          placeholderTextColor={
            disabled
              ? Colors[colorScheme].disabledTextColor
              : Colors[colorScheme].secondaryTextColor
          }
          style={{
            flexShrink: 1,
            width: '100%',
            paddingVertical: 12,
            fontSize: 14,
            color: disabled
              ? Colors[colorScheme].disabledTextColor
              : Colors[colorScheme].textColor,
            outline: 'none',
            letterSpacing: 0.25,
            height: textInputHeight ?? 'auto',
          }}
        />

        {type === 'password' && (
          <TouchableOpacity
            style={{
              height: '100%',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
            onPress={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              <EyeClosed color={Colors[colorScheme].textColor} />
            ) : (
              <Eye color={Colors[colorScheme].textColor} />
            )}
          </TouchableOpacity>
        )}
      </View>

      {warning && warning.length > 0 && (
        <View style={{ width: '100%', flexDirection: 'row', gap: 6 }}>
          <Warning color={Colors[colorScheme].redColor} />
          <Text
            style={{
              fontSize: 12,
              fontWeight: '600',
              letterSpacing: 0.4,
              color: Colors[colorScheme].redColor,
              flexShrink: 1,
              width: '100%',
            }}
          >
            {warning}
          </Text>
        </View>
      )}

      {success && success.length > 0 && (
        <View style={{ width: '100%', flexDirection: 'row', gap: 6 }}>
          <Checkmark color={Colors[colorScheme].greenColor} />
          <Text
            style={{
              fontSize: 12,
              fontWeight: '600',
              letterSpacing: 0.4,
              color: Colors[colorScheme].greenColor,
              flexShrink: 1,
              width: '100%',
            }}
          >
            {success}
          </Text>
        </View>
      )}
    </View>
  );
};

export default TextInput;
