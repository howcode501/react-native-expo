import { useFeedOptionsBottomSheetContext } from "@/app/_layout";
import AddConfIcon from "@/assets/svg/add_conf";
import AddPostIcon from "@/assets/svg/add_post";
import AddQuestionIcon from "@/assets/svg/add_question";
import { DrawerIcon } from "@/assets/svg/draweerIcon";
import AddPost from "@/components/add_post";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { router } from "expo-router";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface DrawerScreenWrapperProps {
  children: React.ReactNode;
}

export const DrawerScreenWrapper: React.FC<DrawerScreenWrapperProps> = ({ children }) => {
  const colorScheme = useColorScheme() ?? "dark";
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { openFeedOptions, closeFeedOptions } = useFeedOptionsBottomSheetContext();
  const { t } = useTranslation();

  // Close drawer when navigating away from this screen
  useEffect(() => {
    const unsubscribe = navigation.addListener('blur', () => {
      // Screen is losing focus (navigating away)
      try {
        navigation.dispatch(DrawerActions.closeDrawer());
      } catch (error) {
        // Ignore if drawer doesn't exist
      }
    });

    return unsubscribe;
  }, [navigation]);

  return (
    <View style={{ flex: 1, backgroundColor: Colors[colorScheme].backgroundColor }}>
      {/* AddPost component with Burger menu icon */}
      <View
        style={{
          width: "100%",
          height: 54,
          top: 0,
          position: "absolute",
          zIndex: 1,
          backgroundColor: Colors[colorScheme].backgroundColor,
        }}
      >
        <AddPost
          leftIcon={<DrawerIcon color={Colors[colorScheme].textColor} />}
          onLeftIconPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          onPress={() =>
            openFeedOptions({
              buttonGroups: [
                [
                  {
                    icon: <AddConfIcon color={Colors[colorScheme].textColor} />,
                    label: t("add.conf"),
                    onPress: () => {
                      closeFeedOptions();
                      router.push("/add_conf");
                    },
                  },
                  {
                    icon: <AddPostIcon color={Colors[colorScheme].textColor} />,
                    label: t("add.post"),
                    onPress: () => {
                      closeFeedOptions();
                      router.push("/add_post");
                    },
                  },
                  {
                    icon: <AddQuestionIcon color={Colors[colorScheme].textColor} />,
                    label: t("add.question"),
                    onPress: () => {
                      closeFeedOptions();
                      router.push("/add_question");
                    },
                  },
                ],
              ],
            })
          }
        />
      </View>

      {/* Screen content */}
      <View style={{ flex: 1, paddingTop: 54 }}>
        {children}
      </View>
    </View>
  );
};
