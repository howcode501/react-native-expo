import { useFocusEffect, useRouter } from "expo-router";
import { JSX, useCallback, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FlatList,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";

import AccountConfidentiality from "@/assets/svg/account-confidentiality";
import AccountManagementIcon from "@/assets/svg/account-management";
import ArrowRight from "@/assets/svg/arrow-right";
import BlockedUsers from "@/assets/svg/blocked-users";
import ChangePassword from "@/assets/svg/change-password";
import Help from "@/assets/svg/help";
import Information from "@/assets/svg/information";
import Language from "@/assets/svg/language";
import Logout from "@/assets/svg/logout";
import SavedPublications from "@/assets/svg/saved-publications";

import { LogOutModal } from "@/app/(main)/(profile)/(settings)/components/log_out_modal";
import { SettingsItem } from "@/app/(main)/(profile)/(settings)/components/settings-item";
import { postLogout } from "@/axios/services/authService";
import LanguageSelect, {
  LanguageSelectRef as LanguageSelectRefType,
} from "@/components/language_select";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import {
  selectUser
} from "@/redux/slices/ProfileSlice/ProfileSlice";
import { setVisibleTechModal } from "@/redux/slices/SettingsSlice/SettingsSlice";
import { clearAllSecureData } from "@/utils/secureStoreUtil";

type SettingsOption = {
  icon: JSX.Element;
  option: string;
  route: string | null;
};

type FlatListItem =
  | { type: "section-title"; title: string }
  | { type: "section-list"; data: SettingsOption[] }
  | { type: "super-mentor" }
  | { type: "logout" };

const SettingsScreen = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "dark";
  const colors = Colors[colorScheme];
  const languageSelectRef = useRef<LanguageSelectRefType>(null);
  const [logOutModal, setLogOutModal] = useState(false);
  const user = useAppSelector(selectUser);
  const dispatch = useAppDispatch();
  const openLanguageSelect = () => {
    languageSelectRef.current?.open?.();
  };

  const handlePress = (item: SettingsOption) => {
    if (!item.route) {
      openLanguageSelect();
      return;
    }
    router.push(`/${item.route}`);
  };

  const handleLogout = async () => {
    try {
      // Call logout API - it will get the current refresh token internally
      await postLogout();
    } catch (error) {
      // Even if logout API fails, we should still clear local data
    } finally {
      // Always clear secure data and navigate to registration
      await clearAllSecureData();
      router.replace("/(registration)");
    }
  };

  useFocusEffect(
    useCallback(() => {
      dispatch(setVisibleTechModal(false));
    }, [dispatch]),
  );

  const accountSettingsOptions: SettingsOption[] = useMemo(
    () => [
      {
        icon: <AccountManagementIcon color={colors.textColor} />,
        option: t("settings.account_settings.account_management"),
        route: "account-management",
      },
      {
        icon: <AccountConfidentiality color={colors.textColor} />,
        option: t("settings.account_settings.account_confidentiality"),
        route: "account-confidentiality",
      },
      {
        icon: <ChangePassword color={colors.textColor} />,
        option: t("settings.account_settings.change_password"),
        route: "change-password",
      },
      {
        icon: <SavedPublications color={colors.textColor} />,
        option: t("settings.account_settings.saved_publications"),
        route: "saved-publications",
      },
      {
        icon: <BlockedUsers color={colors.textColor} />,
        option: t("settings.account_settings.blocked_users"),
        route: "blocked-users",
      },
    ],
    [colors.textColor, t],
  );

  const informationAndSupportOptions: SettingsOption[] = useMemo(
    () => [
      {
        icon: <Help color={colors.textColor} />,
        option: t("settings.information_and_support.help"),
        route: "help-page",
      },
      {
        icon: <Information color={colors.textColor} />,
        option: t("settings.information_and_support.information"),
        route: "information",
      },
      {
        icon: <Language color={colors.textColor} />,
        option: t("settings.information_and_support.language"),
        route: null,
      },
    ],
    [colors.textColor, t],
  );

  const flatListData: FlatListItem[] = useMemo(() => {
    return [
      { type: "section-title", title: t("settings.account_settings.title") },
      { type: "section-list", data: accountSettingsOptions },

      {
        type: "section-title",
        title: t("settings.information_and_support.title"),
      },
      { type: "section-list", data: informationAndSupportOptions },

      { type: "super-mentor" },
      { type: "logout" },
    ];
  }, [accountSettingsOptions, informationAndSupportOptions, t]);

  const renderItem = ({ item }: { item: FlatListItem }) => {
    if (item.type === "section-title") {
      return (
        <View style={{ marginTop: 10, marginBottom: 10 }}>
          <Text
            style={{ fontSize: 20, color: colors.textColor, fontWeight: "600" }}
          >
            {item.title}
          </Text>
        </View>
      );
    }

    if (item.type === "section-list") {
      return (
        <View
          style={{
            backgroundColor: colors.boxBackgroundColor,
            borderRadius: 20,
            marginBottom: 30,
          }}
        >
          {item.data.map((setting, index) => (
            <SettingsItem
              key={index}
              item={setting}
              handlePress={handlePress}
            />
          ))}
        </View>
      );
    }

    // if (item.type === 'super-mentor') {
    //   return (
    //     <TouchableOpacity
    //       style={{
    //         flexDirection: 'row',
    //         alignItems: 'center',
    //         padding: 15,
    //         gap: 10,
    //         marginBottom: 30,
    //         backgroundColor: colors.boxBackgroundColor,
    //         borderRadius: 20,
    //       }}
    //       onPress={() => router.push('/super-mentor')}
    //     >
    //       <SuperMentor color={colors.textColor} />
    //       <Text style={{ color: colors.textColor, flex: 1 }}>
    //         {t('settings.super_mentor')}
    //       </Text>
    //       <ArrowRight color={colors.textColor} />
    //     </TouchableOpacity>
    //   );
    // }

    if (item.type === "logout") {
      return (
        <TouchableOpacity
          style={{
            flexDirection: "row",
            alignItems: "center",
            padding: 15,
            gap: 10,
            marginBottom: 40,
          }}
          onPress={() => setLogOutModal(true)}
        >
          <Logout color={colors.redColor} />
          <Text style={{ color: colors.redColor, flex: 1 }}>
            {t("settings.logout")}
          </Text>
          <ArrowRight color={colors.redColor} />
        </TouchableOpacity>
      );
    }

    return null;
  };

  const verifyAction = {
    verified: null,
    pending: () => {
      return (
        <View
          style={{
            width: "100%",
            position: "sticky",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 12,
            paddingHorizontal: 10,
            gap: 10,
            top: 0,
            zIndex: 10,
            backgroundColor: "#F09310",
            borderBottomLeftRadius: 10,
            borderBottomRightRadius: 10,
          }}
        >
          <Text style={{ fontSize: 18, letterSpacing: 0.5, color: "white" }}>
            {t("settings.account_verification.done")}
          </Text>
        </View>
      );
    },
    non_verified: () => {
      return (
        <TouchableOpacity
          onPress={() => router.push("/account-verification")}
          style={{
            width: "100%",
            position: "sticky",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 12,
            paddingHorizontal: 10,
            gap: 10,
            top: 0,
            zIndex: 10,
            backgroundColor: "#E50914",
            borderBottomLeftRadius: 10,
            borderBottomRightRadius: 10,
          }}
        >
          <Text style={{ fontSize: 18, letterSpacing: 0.5, color: "white" }}>
            {t("settings.account_verification.verification")}
          </Text>
          <ArrowRight color={"white"} />
        </TouchableOpacity>
      );
    },
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.backgroundColor }}>
      {user &&
        verifyAction[user.verification_status as keyof typeof verifyAction]?.()}
      <FlatList
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: 30,
          backgroundColor: colors.backgroundColor,
        }}
        data={flatListData}
        renderItem={renderItem}
        keyExtractor={(item, index) => `${item.type}-${index}`}
      />
      <LanguageSelect ref={languageSelectRef} />
      <LogOutModal
        visible={logOutModal}
        setVisible={setLogOutModal}
        handleLogout={handleLogout}
      />
    </SafeAreaView>
  );
};

export default SettingsScreen;
