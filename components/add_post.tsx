import AddPostPlus from '@/assets/svg/add_post_plus';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { SmartImageAvatar } from '@/utils/imageUtils/smartImageAvatar';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Text, TouchableOpacity, View } from 'react-native';

interface AddPostProps {
  profile_picture?: string;
  onPress?: () => void;
  leftIcon?: React.ReactNode;
  onLeftIconPress?: () => void;
}

export const AddPost: React.FC<AddPostProps> = ({ 
  profile_picture, 
  onPress, 
  leftIcon,
  onLeftIconPress 
}) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();
  
  const handlePress = () => {
    if (onPress) {
      onPress();
    }
  };

  const handleLeftIconPress = () => {
    if (onLeftIconPress) {
      onLeftIconPress();
    }
  };

  return (
    <View
      style={{ paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', flex: 1, gap: 10 }}>
      {leftIcon ? (
        <TouchableOpacity 
          onPress={handleLeftIconPress}
          style={{ width: 40, height: 40, justifyContent: 'center', alignItems: 'center' }}
          activeOpacity={0.7}
        >
          {leftIcon}
        </TouchableOpacity>
      ) : (
        profile_picture && <SmartImageAvatar imgKey={profile_picture} />
      )}
      <TouchableOpacity
        onPress={handlePress}
        style={{
          flex: 1, // fill the remaining width
          flexDirection: 'row',
          alignItems: 'center',
          height: 44,
          borderWidth: 1,
          borderColor: Colors[colorScheme].textColor,
          borderRadius: 22,
          paddingVertical: 10,
          paddingHorizontal: 16,
        }}
      >
        <Text
          style={{
            fontSize: 14,
            letterSpacing: 0.5,
            color: Colors[colorScheme].textColor,
            flex: 1, // allow text to take up remaining space
          }}
          numberOfLines={1} // ensure single line
          ellipsizeMode="tail" // add "..." at the end
        >
          {t('whatisnew')}
        </Text>
        <AddPostPlus color={Colors[colorScheme].textColor} />
      </TouchableOpacity>
    </View>
  );
};
export default AddPost;
