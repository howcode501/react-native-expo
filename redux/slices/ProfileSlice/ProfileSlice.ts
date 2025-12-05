import { getMe, getMyPostProfileThunk, getMyProfile, getMyQuestionProfileThunk, getMyRepostProfileThunk, getMyUnionProfileThunk, getOtherUserProfile, getPostProfileThunk, getQuestionProfileThunk, getRepostProfileThunk, getUnionProfileThunk } from '@/redux/slices/ProfileSlice/asyncthunk';
import { createSlice } from '@reduxjs/toolkit';
import { reducers } from './reducers';
import { IInitialState } from './types';

const initialState: IInitialState = {
  loading: false,
  error: null,
  user: null,
  profileInfo: null,
  otherUserProfileInfo: null,
  myInfo: null,
  // State for other user profiles
  profilePosts: null,
  profileReposts: null,
  profileQuestions: null,
  profileUnions: null,
  // State for current user's own profile
  myProfilePosts: null,
  myProfileReposts: null,
  myProfileQuestions: null,
  myProfileUnions: null,
};

const ProfileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: reducers,
  extraReducers: (builder) => {
    builder
      .addCase(getMe.pending, (state, action) => {
        state.loading = true;
      })
      .addCase(getMe.fulfilled, (state, action) => {
        state.user = action.payload;
        state.myInfo = action.payload;
      })
      .addCase(getMe.rejected, (state, action) => {
        state.loading = false;
      })
      .addCase(getMyProfile.pending, (state, action) => {
        state.loading = true;
      })
      .addCase(getMyProfile.fulfilled, (state, action) => {
        state.profileInfo = action.payload;
      })
      .addCase(getMyProfile.rejected, (state, action) => {
        state.loading = false;
      })
      .addCase(getOtherUserProfile.pending, (state, action) => {
        state.loading = true;
      })
      .addCase(getOtherUserProfile.fulfilled, (state, action) => {
        state.otherUserProfileInfo = action.payload;
      })
      .addCase(getOtherUserProfile.rejected, (state, action) => {
        state.loading = false;
      })
      .addCase(getPostProfileThunk.fulfilled, (state, action) => {
        // For initial load (url is null), replace all data
        // For pagination (url is provided), append data
        const isInitialLoad = !action.meta.arg.url;
        
        state.profilePosts = {
          ...action.payload,
          results: isInitialLoad 
            ? (action.payload.results || []) 
            : [...(state.profilePosts?.results || []), ...(action.payload.results || [])],
        };
      })
      .addCase(getUnionProfileThunk.fulfilled, (state, action) => {
        const isInitialLoad = !action.meta.arg.url;
        
        state.profileUnions = {
          ...action.payload,
          results: isInitialLoad 
            ? (action.payload.results || []) 
            : [...(state.profileUnions?.results || []), ...(action.payload.results || [])],
        };
      })
      .addCase(getQuestionProfileThunk.fulfilled, (state, action) => {
        const isInitialLoad = !action.meta.arg.url;
        
        state.profileQuestions = {
          ...action.payload,
          results: isInitialLoad 
            ? (action.payload.results || []) 
            : [...(state.profileQuestions?.results || []), ...(action.payload.results || [])],
        };
      })
      .addCase(getRepostProfileThunk.fulfilled, (state, action) => {
        const isInitialLoad = !action.meta.arg.url;
        
        state.profileReposts = {
          ...action.payload,
          results: isInitialLoad 
            ? (action.payload.results || []) 
            : [...(state.profileReposts?.results || []), ...(action.payload.results || [])],
        };
      })
      // Handlers for current user's own profile data
      .addCase(getMyPostProfileThunk.fulfilled, (state, action) => {
        const isInitialLoad = !action.meta.arg.url;
        
        state.myProfilePosts = {
          ...action.payload,
          results: isInitialLoad 
            ? (action.payload.results || []) 
            : [...(state.myProfilePosts?.results || []), ...(action.payload.results || [])],
        };
      })
      .addCase(getMyUnionProfileThunk.fulfilled, (state, action) => {
        const isInitialLoad = !action.meta.arg.url;
        
        state.myProfileUnions = {
          ...action.payload,
          results: isInitialLoad 
            ? (action.payload.results || []) 
            : [...(state.myProfileUnions?.results || []), ...(action.payload.results || [])],
        };
      })
      .addCase(getMyQuestionProfileThunk.fulfilled, (state, action) => {
        const isInitialLoad = !action.meta.arg.url;
        
        state.myProfileQuestions = {
          ...action.payload,
          results: isInitialLoad 
            ? (action.payload.results || []) 
            : [...(state.myProfileQuestions?.results || []), ...(action.payload.results || [])],
        };
      })
      .addCase(getMyRepostProfileThunk.fulfilled, (state, action) => {
        const isInitialLoad = !action.meta.arg.url;
        
        state.myProfileReposts = {
          ...action.payload,
          results: isInitialLoad 
            ? (action.payload.results || []) 
            : [...(state.myProfileReposts?.results || []), ...(action.payload.results || [])],
        };
      })
  },
});

export const { setProfileInfo, setCleanProfilePosts, setUpdateProfileQuestionVote, setCleanProfileUnions, setUpdateProfilePostLike,
  setUpdateProfileRepostLike, setUpdateProfilePostSavedState, setUpdateProfileRepostSavedState, setUpdateProfileQuestionSavedState,
  setCleanAllProfileData, setCleanMyProfilePosts, setCleanMyProfileUnions, setCleanAllMyProfileData, 
  setUpdateMyProfilePostLike, setUpdateMyProfileRepostLike, setUpdateMyProfileQuestionVote,
  setUpdateMyProfilePostSavedState, setUpdateMyProfileRepostSavedState, setUpdateMyProfileQuestionSavedState,
  setOtherUserProfileInfo, updateMyProfileRepostContent, clearUnreadNotifications, clearFriendRequestBadge
} = ProfileSlice.actions;
export const selectLoading = (state: any) => state.profileReducer.loading;
export const selectUser = (state: any) => state.profileReducer.user;
export const selectProfileInfo = (state: any) =>
  state.profileReducer.profileInfo; // For current user's complete profile data
export const selectOtherUserProfileInfo = (state: any) =>
  state.profileReducer.otherUserProfileInfo; // For other users' profile data
export const selectMyInfo = (state: any) =>
  state.profileReducer.myInfo; // For current user's basic profile data
export const selectProfilePosts = (state: any) =>
  state.profileReducer.profilePosts;
export const selectProfileReposts = (state: any) =>
  state.profileReducer.profileReposts;
export const selectProfileQuestions = (state: any) =>
  state.profileReducer.profileQuestions;
export const selectProfileUnions = (state: any) =>
  state.profileReducer.profileUnions;

// Selectors for current user's own profile data
export const selectMyProfilePosts = (state: any) =>
  state.profileReducer.myProfilePosts;
export const selectMyProfileReposts = (state: any) =>
  state.profileReducer.myProfileReposts;
export const selectMyProfileQuestions = (state: any) =>
  state.profileReducer.myProfileQuestions;
export const selectMyProfileUnions = (state: any) =>
  state.profileReducer.myProfileUnions;

export default ProfileSlice.reducer;
