import { postSignUpEmail } from "@/axios/services/authService";
import Button from "@/components/button";
import PrivacyAndAgreement from "@/components/privacy_and_agreement";
import TextInput from "@/components/text_input";
import { Colors } from "@/constants/Colors";
import { STORAGE } from "@/constants/keys/storage";
import { useColorScheme } from "@/hooks/useColorScheme";
import { saveTokenSecure } from "@/utils/secureStoreUtil";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { SafeAreaView, ScrollView, View } from "react-native";

export default function RegisterEmailAddress() {
  const params = useLocalSearchParams();
  const university = JSON.parse(params.university as string);
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? "dark";
  const [email, setEmail] = useState("");
  const [warning, setWarning] = useState("");
  const [loading, setLoading] = useState(false);

 const emailAction = {
  RAU: "/^[a-zA-Z]+\\.[a-zA-Z]+\\d*@student\\.rau\\.am$/i",

  BSU: "/^[a-zA-Z0-9._%+-]+@(?!student\\.rau\\.am$|edu\\.ysu\\.am$)[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$/i",

  "Yerevan State University": "/^[a-zA-Z]+\\.[a-zA-Z]+\\d*@edu\\.ysu\\.am$/i",
};

const getEmailFormat = (university: any) => {
  if (!university || !university.label) {
    return new RegExp("");  
  }
  
  const regexString = emailAction[university.label];

  if (!regexString) {
    return new RegExp(""); 
  }

  return new RegExp(
    regexString.replace(/^\/|\/[gimsuy]*$/g, ""),
    (regexString.match(/\/([gimsuy]*)$/) || [])[1] || "",
  );
}

  const handleEmailChange = (text: string) => setEmail(text);

  const handleEmailFormatCheck = (): boolean => {
  const emailRegex = getEmailFormat(university);

   
    const isValid = emailRegex.test(email);

    if (!isValid) {
      setWarning(t("register_email_address_page.pleaseEnterAValidEmailFormat"));

      return false;
    }
    setWarning("");
    return true;
  };

  const handleContinue = async () => {
  
    if (!handleEmailFormatCheck()) {
      setWarning(t("register_email_address_page.pleaseEnterAValidEmailFormat"));
      return;
    }
    try {
      setWarning("");
      setLoading(true);
      postSignUpEmail({
        email: email,
      })
        .then((res: any) => {
          saveTokenSecure(STORAGE.secureToken, res?.data?.reg_session?.token);
          setLoading(false);
          router.push({
            pathname: "/(registration)/email_verification",
            params: {
              ...params,
              email: email,
            },
          });
        })
        .catch((err: any) => {

          setWarning(t("defaultErrorregister_email_address_page"));
          setLoading(false);
        });
    } catch (err: any) {
      setWarning(t("defaultErrorregister_email_address_page"));
    }
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: Colors[colorScheme].backgroundColor,
      }}
    >
      <View
        style={{
          backgroundColor: Colors[colorScheme].backgroundColor,
          flex: 1,
        }}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1 }}
          contentContainerStyle={{
            flexGrow: 1,
            paddingVertical: 12,
            paddingHorizontal: 16,
          }}
        >
          <View
            style={{
              width: "100%",
              alignItems: "center",
              gap: 20,
              flex: 1,
              zIndex: 100,
            }}
          >
            <TextInput
              onBlur={handleEmailFormatCheck}
              onChangeText={handleEmailChange}
              warning={warning}
              type="text"
              placeholder={t(
                "register_email_address_page.enterYourMailPlaceholder",
              )}
            />
            <Button
              loading={loading}
              label={t("register_email_address_page.continue")}
              onPress={handleContinue}
            />
            <PrivacyAndAgreement />
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
