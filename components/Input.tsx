import React, { useState } from 'react';
import { memo } from 'react';
import type { FC, RefObject } from 'react';
import {View, TextInput, StyleSheet, Pressable, useColorScheme, Platform,Text} from 'react-native';
import type {
  TextInputProps,
  KeyboardTypeOptions,
  ReturnKeyTypeOptions,
} from 'react-native';
import {
  TextInputIOSProps,
  TextInputSubmitEditingEventData,
} from 'react-native/Libraries/Components/TextInput/TextInput';

import { NativeSyntheticEvent } from 'react-native/Libraries/Types/CoreEventTypes';
import {useTranslation} from "react-i18next";
import {Colors} from "@/constants/Colors";
import Gutter from "@/components/Gutter";
import { FlexRow } from './flex';


interface IInputsProps {
  label?: string;
  value?: string;
  error?: boolean | null | undefined;
  success?: boolean;
  helpText?: string;
  disabled?: boolean;
  maxLength?: number;
  placeholder?: string;
  onBlur?: () => void;
  onFocus?: () => void;
  onPressIn?: () => void;
  secureTextEntry?: boolean;
  inputRef?: RefObject<TextInput>;
  onChange: (value: string) => void;
  keyboardType?: KeyboardTypeOptions;
  returnKeyType?: ReturnKeyTypeOptions;
  size?: 'sm' | 'md' | 'lg';
  readOnly?: boolean;
  leftIcon?: string;
  rightIcon?: string;
  autoFocus?: boolean;
  clearText?: TextInputIOSProps['clearButtonMode'];
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  inputAccessoryViewID?: string;
  multiline?: boolean;
  defaultValue?: string;
  inputButton?: React.ReactNode;
  rightIconColor?: string;
  onRightIconPress?: () => void;
  onSubmitEditing?:
    | ((e: NativeSyntheticEvent<TextInputSubmitEditingEventData>) => void)
    | undefined;
  isPointerEventsEnabled?: boolean;
  startingText?: string;
  fill?: boolean;
  isLabelOnLine?: boolean;
  autoCorrect?: TextInputProps['autoCorrect'];
}

const Inputs: FC<IInputsProps> = ({
                                    label,
                                    onChange,
                                    value,
                                    placeholder,
                                    error,
                                    helpText,
                                    onBlur,
                                    keyboardType,
                                    returnKeyType,
                                    onFocus,
                                    disabled,
                                    maxLength,
                                    inputRef,
                                    onPressIn,
                                    success,
                                    secureTextEntry,
                                    size = 'lg',
                                    leftIcon,
                                    rightIcon,
                                    readOnly = false,
                                    autoFocus = false,
                                    clearText = 'never',
                                    autoCapitalize = 'sentences',
                                    inputAccessoryViewID,
                                    multiline = false,
                                    defaultValue,
                                    inputButton,
                                    rightIconColor,
                                    onRightIconPress,
                                    onSubmitEditing,
                                    isPointerEventsEnabled = true,
                                    startingText = '',
                                    fill,
                                    isLabelOnLine,
                                    autoCorrect,
                                    ...props
                                  }) => {
  const [isFocused, setIsFocused] = useState<boolean>(false);

  const onInputFocused = () => {
    setIsFocused(true);
    onFocus && onFocus();
  };
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();
  const colors = Colors[colorScheme];
  const onInputBlur = () => {
    setIsFocused(false);
    onBlur && onBlur();
  };

  return (
    <View
      style={fill && multiline && styles.flex}
      onTouchStart={Platform.OS === "android" ? onPressIn : undefined}
      pointerEvents={isPointerEventsEnabled ? undefined : 'none'}>
      {!!label && (
        <View
          style={
            isLabelOnLine
              ? [styles.labelOnLine, { backgroundColor: colors.boxBackgroundColor}]
              : {}
          }>
        <Text>{label}</Text>

          {!isLabelOnLine && <Gutter size={0.5} />}
        </View>
      )}
      <FlexRow
        fill={fill && multiline}
        alignItems={multiline ? 'flex-start' : 'center'}
        style={[
          styles.container,
          styles[size],
          {
            backgroundColor: colors.boxBackgroundColor,
          },
          {
            borderColor: disabled ? 'orange' : colors.disabledBorderColor,
          },
          (error || success) && {
            borderColor: error ? colors.redColor : 'green',
          },
        ]}>
        {leftIcon && (
          <>
            {leftIcon}
            <Gutter horizontal />
          </>
        )}
        {startingText && (
          <View style={styles.startingText}>
            <Text>{startingText}</Text>
          </View>
        )}

        <TextInput
          hitSlop={{ top: 10, bottom: 10 }}
          value={value}
          ref={inputRef}
          // @ts-ignore
          readOnly={readOnly}
          allowFontScaling={false}
          multiline={multiline}
          autoFocus={autoFocus}
          editable={!disabled}
          onBlur={onInputBlur}
          maxLength={maxLength}
          onPressIn={onPressIn}
          onChangeText={onChange}
          onFocus={onInputFocused}
          placeholder={placeholder}
          autoCorrect={autoCorrect}
          clearButtonMode={clearText}
          defaultValue={defaultValue}
          keyboardType={keyboardType}
          returnKeyType={returnKeyType}
          autoCapitalize={autoCapitalize}
          secureTextEntry={secureTextEntry}
          onSubmitEditing={onSubmitEditing}
          placeholderTextColor={colors.textColor}
          inputAccessoryViewID={inputAccessoryViewID}
          style={[
            styles[`inputText_${size}`],
            {
              color: colors.textColor,
            },
            multiline && (fill ? styles.flex : styles.multilineField),
          ]}
          {...props}
        />
        {rightIcon && (
          <Pressable
            onPress={onRightIconPress}
            hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}>
            <Gutter horizontal />
            {rightIcon}
          </Pressable>
        )}
        {inputButton ? inputButton : undefined}
      </FlexRow>
    </View>
  );
};

export const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    borderWidth: 1,
    borderRadius: 10,
  },
  inputText_sm: {
    flex: 1,
    lineHeight: 16,
    //Reset the android native module padding
    paddingVertical: 0,
  },
  inputText_md: {
    flex: 1,
    lineHeight: 20,
    //Reset the android native module padding
    paddingVertical: 0,
  },
  inputText_lg: {
    flex: 1,
    // lineHeight: 20,
    //Reset the android native module padding
    paddingVertical: 0,
  },
  sm: {
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "android" ? 2 : 8,
  },
  md: {
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "android"  ? 5 : 8,
  },
  lg: {
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "android"  ? 8 : 8,
  },
  multilineField: {
    minHeight: 88,
    maxHeight: 150,
    textAlignVertical: 'top',
  },
  transparentBorder: {
    borderColor: 'transparent',
  },
  startingText: {
    transform: [{ translateY: 1 }],
  },
  labelOnLine: {
    top: -9,
    zIndex: 1,
    left: 15,
    position: 'absolute',
    paddingHorizontal: 10,
  },

  uploadButton: {
    borderRadius: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,

    // Android shadow
    elevation: 8,
    overflow: Platform.OS === "android"  ? 'hidden' : 'visible',
  },
  imagesView: {
    width: '100%',
    height: 100,
    backgroundColor: 'rgba(124, 158, 217, 0.2)',
    borderWidth: 1,
    borderColor: "grey",
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageView: {
    width: 90,
    height: 90,
  },
  image: {
    width: 90,
    height: 90,
    borderRadius: 8,
  },
  cancelIcon: {
    position: 'absolute',
    top: 5,
    right: 5,
  },
  createPostButton: {
    width: '100%',
    backgroundColor: "grey",
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
  },
});

export default memo(Inputs);
