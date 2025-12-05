import { useFeedOptionsBottomSheetContext } from "@/app/_layout";
import { CustomDrawerContent } from "@/components/navigation/customDrawerContent/CustomDrawerContent";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Drawer } from "expo-router/drawer";
import { useTranslation } from "react-i18next";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
    SafeAreaView,
    useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Colors } from "@/constants/Colors";
export default function HomeLayout() {
  const colorScheme = useColorScheme() ?? "dark";
  const { openFeedOptions, closeFeedOptions } =
    useFeedOptionsBottomSheetContext();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <Drawer
          screenOptions={{
            headerShown: false,
            drawerType: "slide",
            overlayColor: Colors[colorScheme].drawerBackgroundBlur,
            drawerStyle: {
              backgroundColor: Colors[colorScheme].drawerBackground,
              width: "80%",
            },
          }}
          drawerContent={(props) => <CustomDrawerContent {...props} />}
        >
          <Drawer.Screen name="Feed" options={{ title: t("feed") }} />
          <Drawer.Screen name="Conf" options={{ title: t("conf") }} />
        </Drawer>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}
