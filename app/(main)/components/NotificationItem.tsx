import NotificationIndicator from "@/assets/svg/NotificationIndicator";
import { FlexRow } from "@/components/flex";
import { Colors } from "@/constants/Colors";
import { INotifications } from "@/redux/slices/NotificationsSlice/types";
import { SmartImageUtil } from "@/utils/imageUtils/smartImageUtil";
import { isToday, isYesterday, parseISO } from "date-fns";
import React from "react";
import { Text, TouchableOpacity, useColorScheme, View } from "react-native";

export const NotificationItem = ({ item, onPress }: { item: INotifications, onPress:(item:INotifications)=>void }) => {
  const colorScheme = useColorScheme() ?? "dark";
  const colors = Colors[colorScheme];

  // Format the created_date based on whether it's today, yesterday, or older
  const formatDateTime = (date: Date) => {
    try {
      const parsedDate = parseISO(date.toString());
      
      if (isToday(parsedDate) || isYesterday(parsedDate)) {
        // Show time for today and yesterday notifications
        return parsedDate.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: false 
        });
      } else {
        // Show date for older notifications (Last 7 Days, Earlier)
        return parsedDate.toLocaleDateString('en-US', { 
          month: 'short',
          day: 'numeric'
        });
      }
    } catch (error) {
      return "00:00";
    }
  };

  return (
    <TouchableOpacity
      onPress={()=>onPress(item)}
      style={{
        backgroundColor: item?.read ? colors.backgroundColor : colors.boxBackgroundColor,
        padding: 12,
        flexDirection: "row",
        gap: 12,
        alignItems: "flex-start",
      }}
    >
      {/* Left side - Avatar */}
      <SmartImageUtil 
        imgKey={item?.from_user?.avatar} 
        width={50} 
        height={50} 
        borderRadius={25}
        onLoad={() => {}}
        onError={() => {}}
        style={{}}
      />
      
      {/* Right side - Content */}
      <View style={{ flex: 1, gap: 4 }}>
        {/* Top row - Name and Time */}
        <FlexRow justifyContent="space-between" alignItems="center">
          <Text style={{ fontSize: 16, fontWeight: "bold", color: colors.textColor }}>
            {item?.from_user?.first_name + " " + item?.from_user?.last_name}
          </Text>
          <Text style={{ color: colors.textColor, fontSize: 12 }}>
            {formatDateTime(item?.created_date)}
          </Text>
        </FlexRow>
        
        {/* Bottom row - Content and Read indicator */}
        <FlexRow justifyContent="space-between" alignItems="flex-start">
          <Text style={{ color: colors.textColor, fontSize: 14, flex: 1, marginRight: 20 }}>
            {item?.body}
          </Text>
          {!item?.read && (
            <View style={{ width: 20 }}>
              <NotificationIndicator />
            </View>
          )}
        </FlexRow>
      </View>
    </TouchableOpacity>
  );
};
