import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import { View } from 'react-native';

interface LikesSkeletonProps {
  count?: number;
}

const LikesSkeletonItem = () => {
  const colorScheme = useColorScheme() ?? 'dark';
  
  return (
    <View style={{ 
      flexDirection: 'row', 
      alignItems: 'center', 
      width: '100%', 
      gap: 12, 
      paddingVertical: 8 
    }}>
      {/* Avatar skeleton */}
      <View style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors[colorScheme].skeletonColor,
      }} />
      
      {/* Name skeleton */}
      <View style={{ flex: 1, gap: 4 }}>
        <View style={{
          height: 16,
          width: '70%',
          borderRadius: 8,
          backgroundColor: Colors[colorScheme].skeletonColor,
        }} />
        <View style={{
          height: 14,
          width: '40%',
          borderRadius: 6,
          backgroundColor: Colors[colorScheme].skeletonColor,
          opacity: 0.7,
        }} />
      </View>
      
      {/* Heart icon skeleton */}
      <View style={{
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: Colors[colorScheme].skeletonColor,
      }} />
    </View>
  );
};

export const LikesSkeleton: React.FC<LikesSkeletonProps> = ({ count = 6 }) => {
  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 8, gap: 10 }}>
      {Array.from({ length: count }, (_, index) => (
        <LikesSkeletonItem key={`skeleton-${index}`} />
      ))}
    </View>
  );
};