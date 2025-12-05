import { TextLimitsDisplay } from "@/components/TextLimitsDisplay";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { validateAndProcessText } from "@/utils/textValidation";
import { useNavigation } from "@react-navigation/native";
import React, { useLayoutEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
} from "react-native";

export default function AddConfScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme() ?? "dark";

  const [text, setText] = useState(""); // input value
  const [loading, setLoading] = useState(false); // loading state

  const handleTextChange = (newText: string) => {
    const processedText = validateAndProcessText(newText, text);
    setText(processedText);
  };

  // Set header with Post button
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={handlePost}
          style={{
            paddingVertical: 10,
            borderRadius: 10,
            paddingHorizontal: 14,
            backgroundColor: Colors[colorScheme].buttonBackgroundColor,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            minWidth: 70,
          }}
          disabled={loading || text.trim() === ""}
        >
          {loading ? (
            <ActivityIndicator
              size="small"
              color={Colors[colorScheme].buttonTextColor}
            />
          ) : (
            <Text style={{ color: Colors[colorScheme].buttonTextColor }}>
              Edit
            </Text>
          )}
        </TouchableOpacity>
      ),
      headerStyle: {
        backgroundColor: Colors[colorScheme].backgroundColor,
      },
      headerTintColor: Colors[colorScheme].textColor,
    });
  }, [navigation, colorScheme, text, loading]);

  const handlePost = () => {
    if (text.trim() === "") return;

    setLoading(true);

    // Simulate API call delay
    setTimeout(() => {
      setLoading(false);
      setText(""); // clear input
      // optionally show success toast or navigate back
    }, 2000);
  };

  return (
    <SafeAreaView
      style={{
        backgroundColor: Colors[colorScheme].backgroundColor,
        flex: 1,
      }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 88 : 0}
      >
        <TextInput
          multiline
          value={text}
          onChangeText={handleTextChange}
          placeholder="Share your thoughts..."
          placeholderTextColor={Colors[colorScheme].secondaryTextColor}
          style={{
            flex: 1,
            color: Colors[colorScheme].textColor,
            textAlignVertical: "top",
            fontSize: 14,
            letterSpacing: 0.5,
            paddingHorizontal: 16,
            paddingVertical: 8,
          }}
        />
        <TextLimitsDisplay text={text} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
