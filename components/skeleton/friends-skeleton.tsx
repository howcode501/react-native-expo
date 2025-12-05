import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import { View } from 'react-native';

interface FriendsSkeletonProps {
    count?: number;
}

export const FriendsSkeleton: React.FC<FriendsSkeletonProps> = ({ count = 6 }) => {
    const colorScheme = useColorScheme() ?? 'dark';
    
    const skeletonItems = Array.from({ length: count }, (_, index) => (
        <View
            key={`friend-skeleton-${index}`}
            style={{
                flexDirection: 'row',
                borderBottomWidth: 1,
                borderBottomColor: Colors[colorScheme].skeletonColor,
                alignItems: 'center',
                width: '100%',
                gap: 12,
                paddingVertical: 12
            }}
        >
            {/* Avatar skeleton */}
            <View
                style={{
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    backgroundColor: Colors[colorScheme].skeletonColor,
                    flexShrink: 0
                }}
            />
            
            {/* Text content skeleton */}
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'flex-start', gap: 4 }}>
                {/* Name skeleton */}
                <View
                    style={{
                        width: '70%',
                        height: 20,
                        backgroundColor: Colors[colorScheme].skeletonColor,
                        borderRadius: 4
                    }}
                />
                
                {/* University skeleton */}
                <View
                    style={{
                        width: '50%',
                        height: 16,
                        backgroundColor: Colors[colorScheme].skeletonColor,
                        opacity: 0.7,
                        borderRadius: 4
                    }}
                />
            </View>
        </View>
    ));

    return (
        <View style={{ padding: 16, width: '100%' }}>
            {skeletonItems}
        </View>
    );
};