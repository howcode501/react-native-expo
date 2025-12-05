import ConfIcon from "@/assets/svg/confsIcon";
import { FeedIcon } from "@/assets/svg/feedIcon";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme.web";
import type { DrawerContentComponentProps } from "@react-navigation/drawer";
import { useMemo } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "./Styles";

export const CustomDrawerContent = (props: DrawerContentComponentProps) => {
  const colorScheme = useColorScheme() ?? "dark";
  
  const style = useMemo(() => styles(colorScheme), [colorScheme]);
  const { state, descriptors, navigation } = props;

  const renderIcon = (routeName: string, isFocused: boolean) => {
    const color = isFocused ? Colors[colorScheme].textColor : Colors[colorScheme].secondaryTextColor;

    switch (routeName) {
      case "feed":
        return <FeedIcon color={color} />;
      case "conf":
        return <ConfIcon color={color} />;

      default:
        return null;
    }
  };

  return (
    <View style={style.root}>
      <Text style={style.title}>Pages</Text>

      <View style={style.card}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const options = descriptors[route.key].options;

          const label = options.drawerLabel || options.title || route.name;

          const onPress = () => {
            navigation.navigate(route.name as never);
          };

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              activeOpacity={0.7}
              style={[
                style.item,
                index === state.routes.length - 1 && style.itemLast,
                isFocused && style.itemActive,
              ]}
            >
              <View style={style.iconWrapper}>
                {renderIcon(route.name, isFocused)}
              </View>

              <Text
                style={[style.itemLabel, isFocused && style.itemLabelActive]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};
