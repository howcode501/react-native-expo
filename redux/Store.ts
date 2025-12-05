import networkSlice from '@/redux/slices/NetworkSlice/NetworkSlice';
import notificationsSlice from '@/redux/slices/NotificationsSlice/NotificationsSlice';
import profileSlice from '@/redux/slices/ProfileSlice/ProfileSlice';
import searchSlice from '@/redux/slices/SearchSlice/SearchSlice';
import settingsSlice from '@/redux/slices/SettingsSlice/SettingsSlice';
import postsSlice from '@/redux/slices/postsSlice/PostsSlice';
import { configureStore } from '@reduxjs/toolkit';
import facultySlice from './slices/FacultySlice/FacultySlice';
import bottomSheetsSlice from './slices/bottomSheetsSlice/BottomSheetsSlice';
import feedSlice from './slices/feedSlice/FeedSlice';
import imageSlice from './slices/imageSlice/ImageSlice';
import videoSlice from './slices/videoSlice/VideoSlice';

const store = configureStore({
  reducer: {
    facultyReducer: facultySlice,
    imageReducer: imageSlice,
    video: videoSlice,
    profileReducer: profileSlice,
    networkReducer: networkSlice,
    searchReducer: searchSlice,
    notificationsReducer: notificationsSlice,
    feedReducer: feedSlice,
    bottomSheetsReducer: bottomSheetsSlice,
    settingsReducer: settingsSlice,
    postsReducer:postsSlice,
  },
});

export default store;

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
