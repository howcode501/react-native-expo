import AppLoaderView from "@/components/app_loader";
import Button from "@/components/button";
import SettingToggle from "@/components/setting_toggle";
import { Colors } from "@/constants/Colors";
import { useAppDispatch } from "@/hooks/redux/useRedux";
import { useColorScheme } from "@/hooks/useColorScheme";
import { reportProblem } from "@/redux/slices/SettingsSlice/asyncthunk";
import { rs } from "@/utils/ResponsiveSize";
import { router } from "expo-router";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function ReportProblem() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? "dark";
  const colors = Colors[colorScheme];
  const [showOptions, setShowOptions] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [showTextInput, setShowTextInput] = useState(false);
  const [customProblem, setCustomProblem] = useState("");
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);

  const OPTIONS = [
    {
      option: t("settings.report_problem.cant_form_unions"),
      text: "Can’t form Unions",
    },
    {
      option: t("settings.report_problem.post_models"),
      text: "Post modes are not working properly",
    },
    {
      option: t("settings.report_problem.app_slow"),
      text: "App is being slow",
    },
    {
      option: t("settings.report_problem.other"),
      text: "Other",
    },
  ];

  const handleSelect = (index: number) => {
    setSelected(index);
    setShowOptions(false);
    setShowTextInput(index === OPTIONS.length - 1);
  };

  // Check if report can be submitted
  const canSubmitReport = () => {
    if (selected === null) return false;
    
    const isOther = OPTIONS[selected].text === "Other";
    if (isOther) {
      return customProblem.trim().length > 0;
    }
    
    return true;
  };

  const submitReport = async () => {
    if (selected === null) {
      Alert.alert(t("settings.report_problem.placeholder"));
      return;
    }

    const isOther = OPTIONS[selected].text === "Other";
    
    if (isOther && customProblem.trim().length === 0) {
      Alert.alert(t("settings.report_problem.type_your_report"));
      return;
    }

    const payload = {
      main_cause: isOther ? "Other" : OPTIONS[selected].text,
      content: isOther ? customProblem : OPTIONS[selected].text,
      images: [],
    };
    setLoading(true);
    try {
      await dispatch(reportProblem(payload));
      router.push("/(main)/(profile)/(settings)/report-problem-success");
    } catch (error) {
      console.error("Failed to submit report:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <AppLoaderView />}
      <SafeAreaView
        style={{ flex: 1, backgroundColor: colors.backgroundColor }}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
        >
          <View style={{ flex: 1 }}>
            <ScrollView
              contentContainerStyle={{ padding: 16, paddingBottom: 140 }}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={[styles.title, { color: colors.textColor }]}>
                {t("settings.report_problem.title")}
              </Text>

              <View style={{ height: 70, marginBottom: 10 }}>
                <SettingToggle
                  label={t("settings.report_problem.label")}
                  placeholder={t("settings.report_problem.placeholder")}
                  onPress={() => setShowOptions(!showOptions)}
                  value={
                    selected !== null ? OPTIONS[selected].option : undefined
                  }
                />
              </View>

              {showOptions && (
                <View
                  style={{
                    gap: 24,
                    backgroundColor: colors.boxBackgroundColor,
                    padding: 16,
                    borderRadius: 20,
                    marginBottom: 20,
                  }}
                >
                  {OPTIONS.map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => handleSelect(index)}
                      style={{
                        flexDirection: "row",
                        width: "100%",
                        justifyContent: "space-between",
                      }}
                    >
                      <Text style={{ fontSize: 14, color: colors.textColor }}>
                        {item.option}
                      </Text>
                      <View
                        style={[
                          {
                            width: 20,
                            height: 20,
                            borderRadius: 12,
                            borderWidth: 1,
                            justifyContent: "center",
                            alignItems: "center",
                          },
                          selected === index
                            ? { borderColor: colors.redColor }
                            : { borderColor: colors.textColor },
                        ]}
                      >
                        {selected === index && (
                          <View
                            style={{
                              width: 12,
                              height: 12,
                              borderRadius: 6,
                              backgroundColor: colors.redColor,
                            }}
                          />
                        )}
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {showTextInput && (
                <TextInput
                  style={{
                    height: rs(140),
                    borderRadius: 10,
                    padding: 12,
                    color: colors.textColor,
                    backgroundColor: colors.boxBackgroundColor,
                    marginBottom: 20,
                  }}
                  multiline
                  placeholder={t("settings.report_problem.type_your_report")}
                  placeholderTextColor={colors.secondaryTextColor}
                  value={customProblem}
                  onChangeText={setCustomProblem}
                />
              )}


            </ScrollView>
            {selected !== null && (
              <View
                style={{
                  position: "absolute",
                  bottom: Platform.OS === "ios" ? rs(50) : rs(80),
                  left: 16,
                  right: 16,
                }}
              >
                <Button
                  label={t("settings.report_problem.report")}
                  onPress={submitReport}
                  disabled={!canSubmitReport()}
                />
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
});
