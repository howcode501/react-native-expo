import { useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { Image, StyleSheet } from "react-native";
import Animated, { FadeOut } from "react-native-reanimated";

import { useAppDispatch } from "@/hooks/redux/useRedux";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useNavigationState } from "@/hooks/useNavigationState";
import { getMe } from "@/redux/slices/ProfileSlice/asyncthunk";
import { getMixedFeedsThunk } from "@/redux/slices/feedSlice/asyncthunk";
import { handleAuthFailure } from "@/utils/authUtils";
import { checkNetworkStatus } from "@/utils/networkUtils";

// keep native splash until we hide
SplashScreen.preventAutoHideAsync();

export default function Index() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "dark";
  const { setNavigationReady } = useNavigationState();

  useEffect(() => {
    const prepare = async () => {
      try {
        const networkStatus = await checkNetworkStatus();
        
        if (!networkStatus.hasInternetConnection) {
          await SplashScreen.hideAsync();
          router.replace('/no-connection');
          setTimeout(() => setNavigationReady(false), 200);
          return;
        }
        
        if (!networkStatus.isServerAccessible) {
          await SplashScreen.hideAsync();
          router.replace('/problem-page');
          setTimeout(() => setNavigationReady(false), 200);
          return;
        }
        
        
        // Step 2: Validate and refresh authentication tokens
        const { validateAndRefreshTokens } = await import('../helpers/splashScreen/checkToken');
        const hasValidTokens = await validateAndRefreshTokens();

        if (hasValidTokens) {       
          try {
            // Add timeout to prevent hanging
            const getMePromise = dispatch(getMe());
            const timeoutPromise = new Promise((_, reject) => 
              setTimeout(() => reject(new Error('getMe timeout after 10 seconds')), 10000)
            );
            
            const result = await Promise.race([getMePromise, timeoutPromise]) as any;
            
            // Check if the request was rejected due to authentication issues
            if (result.type === 'profile/getMe/rejected') {
              const payload = result.payload;
              if (payload?.isAuthError || payload?.status === 401) {
                throw new Error('Authentication failed - invalid token');
              } else {
                // Non-auth error, log but continue
              }
            }
          } catch (error: any) {
            // Clear tokens and navigate to login on auth failure
            await SplashScreen.hideAsync();
            await handleAuthFailure(router, 'getMe API call failed');
            setTimeout(() => setNavigationReady(false), 200);
            return;
          }
        }

        // Step 3: Hide native splash and show GIF
        await SplashScreen.hideAsync();
        
        // Step 4: Start preloading feed data during animation (don't await)
        if (hasValidTokens) {
          dispatch(getMixedFeedsThunk(null));
        }

        // Step 5: Wait for GIF animation to play (2s)
        await new Promise((res) => setTimeout(res, 2000));
        
        // Step 6: Navigate based on token validation result
        if (hasValidTokens) {
          router.replace("/(main)/(home)/feed");
          setTimeout(() => {
            setNavigationReady(true);
          }, 200);
        } else {
          router.replace("/(registration)");
          setTimeout(() => {
            setNavigationReady(false);
          }, 200);
        }
        
        
      } catch (err: any) {
        console.error('❌ App startup: Critical error during initialization:', err);
        await SplashScreen.hideAsync();
        
        // Try to determine if it's a network issue
        if (err.message?.includes('network') || err.message?.includes('fetch')) {
          router.replace('/no-connection');
        } else {
          router.replace("/(registration)");
        }
        
        setTimeout(() => {
          setNavigationReady(false);
        }, 200);
      }
    };

    prepare();
  }, []);

  // show animated splash while preparing
  return (
    <Animated.View
      style={styles.container}
      exiting={FadeOut.duration(500)} // fade out transition
    >
      {
        colorScheme == "dark" ? <Image
          source={require("@/assets/images/dark_mode_preview.gif")}
          style={styles.gif}
        />
        : <Image
          source={require("@/assets/images/light_mode_preview.gif")}
          style={styles.gif}
        />
      }
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  gif: { width: "100%", height: "100%", resizeMode: "contain" },
});
