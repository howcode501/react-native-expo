import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useDeepLinking } from "@/hooks/useDeepLinking";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import i18next from "@/languages/i18n";
import store from "@/redux/Store";
import { ToastProvider } from '@/utils/ToastProvider';
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { useTranslation } from 'react-i18next';

import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { I18nextProvider } from 'react-i18next';
import { Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PaperProvider } from "react-native-paper";
import 'react-native-reanimated';
import { Provider } from 'react-redux';

import { AnswerReplayBottomSheet } from '@/components/answer_replay_bottom_sheet';
import type { AnswersBottomSheetRef } from '@/components/answers_bottom_sheet';
import AnswersBottomSheet from '@/components/answers_bottom_sheet';
import type { BlockUserBottomSheetRef } from '@/components/block_user_bottom_sheet';
import BlockUserBottomSheet from '@/components/block_user_bottom_sheet';
import type { CommentsBottomSheetRef } from '@/components/comments_bottom_sheet';
import CommentsBottomSheet from '@/components/comments_bottom_sheet';
import type { FeedOptionsBottomSheetRef } from '@/components/feed_options_bottom_sheet';
import FeedOptionsBottomSheet from '@/components/feed_options_bottom_sheet';
import type { FriendsBottomSheetRef } from '@/components/friends_bottom_sheet';
import FriendsBottomSheet from '@/components/friends_bottom_sheet';
import type { InformationBottomSheetRef } from '@/components/information_bottom_sheet';
import InformationBottomSheet from '@/components/information_bottom_sheet';
import type { LikesBottomSheetRef } from '@/components/likes_bottom_sheet';
import LikesBottomSheet from '@/components/likes_bottom_sheet';
import { NonVerifiedUserHandlerSetup } from '@/components/NonVerifiedUserHandlerSetup';
import { ReplayBottomSheet } from '@/components/replay_bottom_sheet';
import ReportBottomSheet from '@/components/report_bottom_sheet';
import type { RepostBottomSheetRef } from '@/components/repost_bottom_sheet';
import RepostBottomSheet from '@/components/repost_bottom_sheet';
import { Toast } from '@/components/Toast';
import UpdateBottomSheet from '@/components/UpdateBottomSheet';
import { UpdateManager } from '@/components/UpdateManager';
import type { WarningBottomSheetRef } from '@/components/warning_bottom_sheet';
import WarningBottomSheet from '@/components/warning_bottom_sheet';
import { FeedVideoProvider } from '@/contexts/FeedVideoContext';
import { UpdateProvider } from '@/contexts/UpdateContext';
import { setCleanLikes } from '@/redux/slices/feedSlice/FeedSlice';
import { applyMIUIWorkarounds } from '@/utils/miuiUtils';
import { setGlobalToastFunction, useToast } from '@/utils/toast';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

// Initialize MIUI workarounds
applyMIUIWorkarounds();

if (__DEV__) {
  require("../ReactatronConfig");
}

// Component to handle deep linking and push notifications inside Redux Provider context
const DeepLinkingHandler = () => {
  useDeepLinking();
  usePushNotifications();
  return null;
};

// FeedOptionsBottomSheet context
interface FeedOptionsBottomSheetContextType {
  openFeedOptions: (options?: any) => void;
  closeFeedOptions: () => void;
}

const FeedOptionsBottomSheetContext = createContext<
  FeedOptionsBottomSheetContextType | undefined
>(undefined);

export const useFeedOptionsBottomSheetContext = () => {
  const context = useContext(FeedOptionsBottomSheetContext);
  if (!context) {
    throw new Error(
      "useFeedOptionsBottomSheetContext must be used within FeedOptionsBottomSheetContext.Provider",
    );
  }
  return context;
};

// ReportBottomSheet context
interface ReportBottomSheetContextType {
  openReport: (options?: any) => void;
  closeReport: () => void;
}

const ReportBottomSheetContext = createContext<
  ReportBottomSheetContextType | undefined
>(undefined);

export const useReportBottomSheetContext = () => {
  const context = useContext(ReportBottomSheetContext);
  if (!context) {
    throw new Error(
      "useReportBottomSheetContext must be used within ReportBottomSheetContext.Provider",
    );
  }
  return context;
};

// LikesBottomSheet context
interface LikesBottomSheetContextType {
  openLikes: (options?: any) => void;
  closeLikes: () => void;
}

const LikesBottomSheetContext = createContext<
  LikesBottomSheetContextType | undefined
>(undefined);

export const useLikesBottomSheetContext = () => {
  const context = useContext(LikesBottomSheetContext);
  if (!context) {
    throw new Error(
      "useLikesBottomSheetContext must be used within LikesBottomSheetContext.Provider",
    );
  }
  return context;
};

// FriendsBottomSheet context
interface FriendsBottomSheetContextType {
  openFriends: (options?: any) => void;
  closeFriends: () => void;
}

const FriendsBottomSheetContext = createContext<
  FriendsBottomSheetContextType | undefined
>(undefined);

export const useFriendsBottomSheetContext = () => {
  const context = useContext(FriendsBottomSheetContext);
  if (!context) {
    throw new Error(
      "useFriendsBottomSheetContext must be used within FriendsBottomSheetContext.Provider",
    );
  }
  return context;
};

// InformationBottomSheet context
interface InformationBottomSheetContextType {
  openInformation: (options?: any) => void;
  closeInformation: () => void;
}

const InformationBottomSheetContext = createContext<
  InformationBottomSheetContextType | undefined
>(undefined);

export const useInformationBottomSheetContext = () => {
  const context = useContext(InformationBottomSheetContext);
  if (!context) {
    throw new Error(
      "useInformationBottomSheetContext must be used within InformationBottomSheetContext.Provider",
    );
  }
  return context;
};

// BlockUserBottomSheet context
interface BlockUserBottomSheetContextType {
  openBlockUser: (options?: any) => void;
  closeBlockUser: () => void;
}

const BlockUserBottomSheetContext = createContext<
  BlockUserBottomSheetContextType | undefined
>(undefined);

export const useBlockUserBottomSheetContext = () => {
  const context = useContext(BlockUserBottomSheetContext);
  if (!context) {
    throw new Error(
      "useBlockUserBottomSheetContext must be used within BlockUserBottomSheetContext.Provider",
    );
  }
  return context;
};

// CommentsBottomSheet context
interface CommentsBottomSheetContextType {
  openComments: (options?: any) => void;
  closeComments: () => void;
}

const CommentsBottomSheetContext = createContext<
  CommentsBottomSheetContextType | undefined
>(undefined);

export const useCommentsBottomSheetContext = () => {
  const context = useContext(CommentsBottomSheetContext);
  if (!context) {
    throw new Error(
      "useCommentsBottomSheetContext must be used within CommentsBottomSheetContext.Provider",
    );
  }
  return context;
};

// repostBottomSheet context
interface RepostBottomSheetContextType {
  openRepost: (options?: any) => void;
  closeRepost: () => void;
}

const RepostBottomSheetContext = createContext<
  RepostBottomSheetContextType | undefined
>(undefined);

export const useRepostBottomSheetContext = () => {
  const context = useContext(RepostBottomSheetContext);
  if (!context) {
    throw new Error(
      "useRepostBottomSheetContext must be used within RepostBottomSheetContext.Provider",
    );
  }
  return context;
};

// AnswersBottomSheet context
interface AnswersBottomSheetContextType {
  openAnswers: (options?: any) => void;
  closeAnswers: () => void;
}

const AnswersBottomSheetContext = createContext<
  AnswersBottomSheetContextType | undefined
>(undefined);

export const useAnswersBottomSheetContext = () => {
  const context = useContext(AnswersBottomSheetContext);
  if (!context) {
    throw new Error(
      "useAnswersBottomSheetContext must be used within AnswersBottomSheetContext.Provider",
    );
  }
  return context;
};

// WarningBottomSheet context
interface WarningBottomSheetContextType {
  openWarning: (options?: any) => void;
  closeWarning: () => void;
}

const WarningBottomSheetContext = createContext<
  WarningBottomSheetContextType | undefined
>(undefined);

export const useWarningBottomSheetContext = () => {
  const context = useContext(WarningBottomSheetContext);
  if (!context) {
    throw new Error(
      'useWarningBottomSheetContext must be used within WarningBottomSheetContext.Provider',
    );
  }
  return context;
};

export default function RootLayout() {
  const colorScheme = useColorScheme() ?? "dark";
  
  // MIUI debugging
  useEffect(() => {
    if (Platform.OS === 'android') {

    }
  }, []);
  
  // Custom themes with text color back button
  const CustomDarkTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      primary: Colors.dark.textColor, // Back button color from theme
    },
  };

  const CustomLightTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: Colors.light.textColor, // Back button color from theme
    },
  };
  // const dispatch = useAppDispatch();

  // Hide splash screen when app is ready
  useEffect(() => {
    const hideSplashScreen = async () => {
      try {
        // You can add any app initialization logic here
        // For example: loading fonts, checking authentication, etc.
        
        // Simulate some loading time if needed
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Hide the splash screen
        await SplashScreen.hideAsync();
      } catch (error) {
      }
    };

    hideSplashScreen();
  }, []);

  const feedOptionsBottomSheetRef = useRef<FeedOptionsBottomSheetRef>(null);
  const [feedOptionsProps, setFeedOptionsProps] = useState<any>(null);
  const reportBottomSheetRef = useRef<FeedOptionsBottomSheetRef>(null);
  const [reportProps, setReportProps] = useState<any>(null);
  const likesBottomSheetRef = useRef<LikesBottomSheetRef>(null);
  const [likesBottomSheetProps, setLikesBottomSheetProps] = useState<any>(null);
  const friendsBottomSheetRef = useRef<FriendsBottomSheetRef>(null);
  const [friendsBottomSheetProps, setFriendsBottomSheetProps] =
    useState<any>(null);
  const informationBottomSheetRef = useRef<InformationBottomSheetRef>(null);
  const [informationBottomSheetProps, setInformationBottomSheetProps] =
    useState<any>(null);
  const blockUserBottomSheetRef = useRef<BlockUserBottomSheetRef>(null);
  const [blockUserBottomSheetProps, setBlockUserBottomSheetProps] =
    useState<any>(null);
  const repostBottomSheetRef = useRef<RepostBottomSheetRef>(null);
  const [repostBottomSheetProps, setRepostBottomSheetProps] =
    useState<any>(null);
  const answersBottomSheetRef = useRef<AnswersBottomSheetRef>(null);
  const [answersBottomSheetProps, setAnswersBottomSheetProps] =
    useState<any>(null);
  const commentsBottomSheetRef = useRef<CommentsBottomSheetRef>(null);
  const [commentsBottomSheetProps, setCommentsBottomSheetProps] =
    useState<any>(null);
  const warningBottomSheetRef = useRef<WarningBottomSheetRef>(null);
  const [warningBottomSheetProps, setWarningBottomSheetProps] =
    useState<any>(null);
  const updateBottomSheetRef = useRef<any>(null);
const { t } = useTranslation();
  const openFeedOptions = useCallback((options?: any) => {
    setFeedOptionsProps(options || null);
    // Wait for state to update, then open the sheet
    setTimeout(() => {
      feedOptionsBottomSheetRef.current?.open();
    }, 0);
  }, []);
  const closeFeedOptions = useCallback(() => {
    feedOptionsBottomSheetRef.current?.close();
    setFeedOptionsProps(null);
  }, []);

  const openReport = useCallback((options?: any) => {
    setReportProps(options || null);
    // Wait for state to update, then open the sheet
    setTimeout(() => {
      reportBottomSheetRef.current?.open();
    }, 0);
  }, []);
  const closeReport = useCallback(() => {
    reportBottomSheetRef.current?.close();
    setReportProps(null);
  }, []);

  const openLikes = useCallback((options?: any) => {
    setLikesBottomSheetProps(options || null);
    setTimeout(() => {
      likesBottomSheetRef.current?.open();
    }, 0);
  }, []);
  const closeLikes = useCallback(() => {
    store.dispatch(setCleanLikes());
    likesBottomSheetRef.current?.close();
    setLikesBottomSheetProps(null);
  }, []);

  const openFriends = useCallback((options?: any) => {
    setFriendsBottomSheetProps(options || null);
    setTimeout(() => {
      friendsBottomSheetRef.current?.open();
    }, 0);
  }, []);
  const closeFriends = useCallback(() => {
    friendsBottomSheetRef.current?.close();
    setFriendsBottomSheetProps(null);
  }, []);

  const openInformation = useCallback((options?: any) => {
    setInformationBottomSheetProps(options || null);
    setTimeout(() => {
      informationBottomSheetRef.current?.open();
    }, 0);
  }, []);
  const closeInformation = useCallback(() => {
    informationBottomSheetRef.current?.close();
    setInformationBottomSheetProps(null);
  }, []);

  const openBlockUser = useCallback((options?: any) => {
    setBlockUserBottomSheetProps(options || null);
    setTimeout(() => {
      blockUserBottomSheetRef.current?.open();
    }, 0);
  }, []);
  const closeBlockUser = useCallback(() => {
    blockUserBottomSheetRef.current?.close();
    setBlockUserBottomSheetProps(null);
  }, []);

  const openRepost = useCallback((options?: any) => {
    setRepostBottomSheetProps(options || null);
    setTimeout(() => {
      repostBottomSheetRef.current?.open();
    }, 0);
  }, []);
  const closeRepost = useCallback(() => {
    repostBottomSheetRef.current?.close();
    setRepostBottomSheetProps(null);
  }, []);

  const openAnswers = useCallback((options?: any) => {
    setAnswersBottomSheetProps(options || null);
    setTimeout(() => {
      answersBottomSheetRef.current?.open();
    }, 0);
  }, []);
  const closeAnswers = useCallback(() => {
    answersBottomSheetRef.current?.close();
    setAnswersBottomSheetProps(null);
  }, []);

  const openComments = useCallback((options?: any) => {
    setCommentsBottomSheetProps(options || null);
    setTimeout(() => {
      commentsBottomSheetRef.current?.open();
    }, 0);
  }, []);
  const closeComments = useCallback(() => {
    commentsBottomSheetRef.current?.close();
    setCommentsBottomSheetProps(null);
  }, []);

  const openWarning = useCallback((options?: any) => {
    setWarningBottomSheetProps(options || null);
    setTimeout(() => {
      warningBottomSheetRef.current?.open();
    }, 0);
  }, []);
  const closeWarning = useCallback(() => {
    warningBottomSheetRef.current?.close();
    setWarningBottomSheetProps(null);
  }, []);

  return (
    <PaperProvider>
      <Provider store={store}>
        <UpdateProvider>
          <ToastProvider>
            <FeedVideoProvider>
              <DeepLinkingHandler />
              <ToastSetup />
              <UpdateManager updateBottomSheetRef={updateBottomSheetRef} />
              <GestureHandlerRootView style={{ flex: 1 }}>
                <BottomSheetModalProvider>
                  <I18nextProvider i18n={i18next}>
                    <ThemeProvider
                      value={colorScheme === 'dark' ? CustomDarkTheme : CustomLightTheme}
                  >
                <AnswersBottomSheetContext.Provider value={{ openAnswers, closeAnswers }}>
                  <ReportBottomSheetContext.Provider value={{ openReport, closeReport }}>
                    <CommentsBottomSheetContext.Provider
                      value={{ openComments, closeComments }}
                    >
                      <LikesBottomSheetContext.Provider
                        value={{ openLikes, closeLikes }}
                      >
                        <FriendsBottomSheetContext.Provider
                          value={{ openFriends, closeFriends }}
                        >
                          <InformationBottomSheetContext.Provider
                            value={{ openInformation, closeInformation }}
                          >
                            <BlockUserBottomSheetContext.Provider
                              value={{ openBlockUser, closeBlockUser }}
                            >
                              <RepostBottomSheetContext.Provider
                                value={{ openRepost, closeRepost }}
                              >
                                <WarningBottomSheetContext.Provider
                                  value={{ openWarning, closeWarning }}
                                >
                                  <NonVerifiedUserHandlerSetup />
                                  <FeedOptionsBottomSheetContext.Provider
                                    value={{ openFeedOptions, closeFeedOptions }}
                                  >
                                  <FeedOptionsBottomSheet
                                    ref={feedOptionsBottomSheetRef}
                                    buttonGroups={
                                      feedOptionsProps?.buttonGroups || []
                                    }
                                  />

                                      <ReportBottomSheet
                                        ref={reportBottomSheetRef}
                                        {...reportProps}
                                      />

                                      <LikesBottomSheet
                                        ref={likesBottomSheetRef}
                                        {...likesBottomSheetProps}
                                      />
                                      <FriendsBottomSheet
                                        ref={friendsBottomSheetRef}
                                        {...friendsBottomSheetProps}
                                      />
                                      <InformationBottomSheet
                                        ref={informationBottomSheetRef}
                                        {...informationBottomSheetProps}
                                      />
                                      <BlockUserBottomSheet
                                        ref={blockUserBottomSheetRef}
                                        {...blockUserBottomSheetProps}
                                      />
                                      <RepostBottomSheet
                                        ref={repostBottomSheetRef}
                                        {...repostBottomSheetProps}
                                      />
                                      <AnswersBottomSheet
                                        ref={answersBottomSheetRef}
                                        {...answersBottomSheetProps}
                                      />
                                      <CommentsBottomSheet
                                        ref={commentsBottomSheetRef}
                                        {...commentsBottomSheetProps}
                                      />
                                      <WarningBottomSheet
                                        ref={warningBottomSheetRef}
                                        icon={warningBottomSheetProps?.icon}
                                        title={warningBottomSheetProps?.title}
                                        description={warningBottomSheetProps?.description}
                                        buttonText={warningBottomSheetProps?.buttonText}
                                        onButtonPress={warningBottomSheetProps?.onButtonPress}
                                      />
                                      <UpdateBottomSheet
                                        ref={updateBottomSheetRef}
                                      />
                                  
                                   <View style={{ flex: 1 }}>
                                    <Stack initialRouteName="(registration)">
                                      <Stack.Screen
                                        name="(registration)"
                                        options={{ headerShown: false }}
                                      />
                                      <Stack.Screen
                                        name="(main)"
                                        options={{
                                          headerShown: false,
                                          animation: "fade",
                                        }}
                                      />
                                      <Stack.Screen
                                        name="add_conf"
                                        options={{
                                          headerTitle: t("add.conf"),
                                          headerBackButtonDisplayMode:
                                            "minimal",
                                          headerShadowVisible: false,
                                          headerTintColor: Colors[colorScheme].textColor,
                                          headerTitleStyle: { color: Colors[colorScheme].textColor },
                                        }}
                                      />
                                      <Stack.Screen
                                        name="add_post"
                                        options={{
                                          headerTitle: t("add.post"),
                                          headerBackButtonDisplayMode:
                                            "minimal",
                                          headerShadowVisible: false,
                                          headerTintColor: Colors[colorScheme].textColor,
                                          headerTitleStyle: { color: Colors[colorScheme].textColor },
                                        }}
                                      />
                                      <Stack.Screen
                                        name="add_question"
                                        options={{
                                          headerTitle: t("add.question"),
                                          headerBackButtonDisplayMode:
                                            "minimal",
                                          headerShadowVisible: false,
                                          headerTintColor: Colors[colorScheme].textColor,
                                          headerTitleStyle: { color: Colors[colorScheme].textColor },
                                        }}
                                      />
                                      <Stack.Screen
                                        name="edit_conf"
                                        options={{
                                          headerTitle: t("edit_conf"),
                                          headerBackButtonDisplayMode:
                                            "minimal",
                                          headerShadowVisible: false,
                                          headerTintColor: Colors[colorScheme].textColor,
                                          headerTitleStyle: { color: Colors[colorScheme].textColor },
                                        }}
                                      />
                                      <Stack.Screen
                                        name="edit_post"
                                        options={{
                                          headerTitle: t("edit_post"),
                                          headerBackButtonDisplayMode:
                                            "minimal",
                                          headerShadowVisible: false,
                                          headerTintColor: Colors[colorScheme].textColor,
                                          headerTitleStyle: { color: Colors[colorScheme].textColor },
                                        }}
                                      />
                                      <Stack.Screen
                                        name="edit_question"
                                        options={{
                                          headerTitle: t("edit_question"),
                                          headerBackButtonDisplayMode:
                                            "minimal",
                                          headerShadowVisible: false,
                                          headerTintColor: Colors[colorScheme].textColor,
                                          headerTitleStyle: { color: Colors[colorScheme].textColor },
                                        }}
                                      />

                                      <Stack.Screen
                                        name="media-player"
                                        options={{
                                          presentation: "fullScreenModal",
                                          headerShown: true,
                                          animation: "fade",
                                          headerTintColor: Colors[colorScheme].textColor,
                                        }}
                                      />
                                      <Stack.Screen
                                        name="post_preview"
                                        options={{
                                          headerShown: true,
                                          headerTitle: t("conf_post.post"),
                                          headerBackButtonDisplayMode:
                                            "minimal",
                                          headerTintColor: Colors[colorScheme].textColor,
                                          headerTitleStyle: { color: Colors[colorScheme].textColor },
                                        }}
                                      />
                                      <Stack.Screen
                                        name="conf-preview"
                                        options={{
                                          headerShown: true,
                                          headerTitle: "Conf",
                                          headerBackButtonDisplayMode:
                                            "minimal",
                                          headerTintColor: Colors[colorScheme].textColor,
                                          headerTitleStyle: { color: Colors[colorScheme].textColor },
                                        }}
                                      />
                                      <Stack.Screen
                                        name="question-preview"
                                        options={{
                                          headerShown: true,
                                          headerTitle: "Question",
                                          headerBackButtonDisplayMode:
                                            "minimal",
                                          headerTintColor: Colors[colorScheme].textColor,
                                          headerTitleStyle: { color: Colors[colorScheme].textColor },
                                        }}
                                      />
                                      <Stack.Screen
                                        name="profile-media-player"
                                        options={{
                                          presentation:
                                            "containedTransparentModal",
                                          headerShown: true,
                                          animation: "fade",
                                          headerTintColor: Colors[colorScheme].redColor,
                                        }}
                                      />
                                      <Stack.Screen
                                        name="+not-found"
                                        options={{ 
                                          headerBackTitle: "Back",
                                          headerTintColor: Colors[colorScheme].textColor,
                                        }}
                                      />
                                      <Stack.Screen
                                        name="strict-update"
                                        options={{ 
                                          headerShown: false,
                                          gestureEnabled: false,
                                        }}
                                      />
                                      <Stack.Screen
                                        name="index"
                                        options={{ headerShown: false }}
                                      />
                                    </Stack>
                                    <StatusBar style="auto" />
                                    <ReplayBottomSheet />
                                    <AnswerReplayBottomSheet />
                                  </View>
                                </FeedOptionsBottomSheetContext.Provider>
                                </WarningBottomSheetContext.Provider>
                              </RepostBottomSheetContext.Provider>
                            </BlockUserBottomSheetContext.Provider>
                          </InformationBottomSheetContext.Provider>
                        </FriendsBottomSheetContext.Provider>
                      </LikesBottomSheetContext.Provider>
                    </CommentsBottomSheetContext.Provider>
                  </ReportBottomSheetContext.Provider>
                </AnswersBottomSheetContext.Provider>
              </ThemeProvider>
            </I18nextProvider>
          </BottomSheetModalProvider>
        </GestureHandlerRootView>
        <RootToast />
            </FeedVideoProvider>
          </ToastProvider>
        </UpdateProvider>
      </Provider>
      
    </PaperProvider>
  );
}

// Component to set up global toast function
function ToastSetup() {
  const { showToast } = useToast();
  
  useEffect(() => {
    setGlobalToastFunction(showToast);
  }, [showToast]);
  
  return null;
}

// Component to render the toast at the root level
function RootToast() {
  const { toastState, hideToast } = useToast();
  
  return (
    <Toast
      message={toastState.message}
      visible={toastState.visible}
      duration={toastState.duration}
      onHide={hideToast}
    />
  );
}
