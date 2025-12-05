import {
  deactivateAccount,
  deleteUserAccount,
  getConfidentialitySettings,
  getSavedFeed,
  getUserBlackList,
  setBio,
  setConfidentialitySetting,
  setUserMainInfo,
  setUserNewPassword,
  unBlockUser,
} from '@/redux/slices/SettingsSlice/asyncthunk';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { reducers } from './reducers';
import { IInitialState } from './types';

const initialState: IInitialState = {
  loading: false,
  error: null,
  visibleTechModal: false,
  blacklist: [],
  userConfidentiality: {},
  savedPosts: [],
  savedReposts: [],
  savedQuestions: [],
  savedConfs: [],
  pagination: {
    post: { next: null, count: 0 },
    question: { next: null, count: 0 },
    conf: { next: null, count: 0 },
    repost: { next: null, count: 0 },
  },
};

const SettingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: reducers,
  extraReducers: (builder) => {
    builder
      .addCase(setBio.pending, (state, action) => {
        state.loading = true;
      })
      .addCase(setBio.rejected, (state, action) => {
        state.loading = false;
      })
      .addCase(setUserNewPassword.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(setUserNewPassword.pending, (state, action) => {
        state.loading = true;
      })
      .addCase(setUserNewPassword.fulfilled, (state, action) => {
        state.loading = false;
      })
      .addCase(deleteUserAccount.pending, (state, action) => {
        state.loading = true;
      })
      .addCase(deactivateAccount.fulfilled, (state, action) => {
        state.loading = false;
      })
      .addCase(deactivateAccount.pending, (state, action) => {
        state.loading = true;
      })
      .addCase(deactivateAccount.rejected, (state, action) => {
        state.loading = false;
      })
      .addCase(setUserMainInfo.rejected, (state, action) => {
        state.loading = false;
      })
      .addCase(deleteUserAccount.rejected, (state, action) => {
        state.loading = false;
      })
      .addCase(deleteUserAccount.fulfilled, (state, action) => {
        state.loading = false;
      })
      .addCase(getUserBlackList.pending, (state, action) => {
        state.loading = true;
      })
      .addCase(getUserBlackList.fulfilled, (state, action) => {
        state.blacklist = action.payload.blacklisted_users;
      })

      .addCase(
        unBlockUser.fulfilled,
        (state, action: PayloadAction<number>) => {
          state.blacklist = state.blacklist.filter(
            (user) => user.id !== action.payload,
          );
        },
      )
      .addCase(
        getConfidentialitySettings.fulfilled,
        (state, action: PayloadAction<number>) => {
          state.userConfidentiality = action.payload;
        },
      )
      .addCase(
        setConfidentialitySetting.fulfilled,
        (state, action: PayloadAction<number>) => {
          state.userConfidentiality = action.payload;
        },
      )
      .addCase(getSavedFeed.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSavedFeed.fulfilled, (state, action) => {
        state.loading = false;
        const { type, data } = action.payload;

        state.pagination[type] = {
          next: data.next,
          count: data.count,
        };

        if (data.previous) {
          // append next page results
          if (type === 'post') state.savedPosts.push(...data.results);
          if (type === 'question') state.savedQuestions.push(...data.results);
          if (type === 'conf') state.savedConfs.push(...data.results);
          if (type === 'repost') state.savedReposts.push(...data.results);
        } else {
          // first page, replace old results
          if (type === 'post') state.savedPosts = data.results;
          if (type === 'question') state.savedQuestions = data.results;
          if (type === 'conf') state.savedConfs = data.results;
          if (type === 'repost') state.savedReposts = data.results;
        }
      })

      .addCase(getSavedFeed.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setSavedFeedPostSaved,
  setSavedConfSaved,
  setSavedQuestionsSaved,
  setSavedRepostSaved,
  setSavedConfLikes,
  setSavedPostLikes,
  setSavedRepostLikes,
  setSavedQuestionVoteUpdate,
  setVisibleTechModal,
  updateSavedRepostContent,
} = SettingsSlice.actions;
export const selectSettingsError = (state: any) => state.settingsReducer.error;
export const selectBlacklist = (state: any) => state.settingsReducer.blacklist;
export const selectConfSettings = (state: any) =>
  state.settingsReducer.userConfidentiality;
export const selectLoading = (state: any) => state.settingsReducer.loading;
export const selectVisibleTechModal = (state: any) => state.settingsReducer.visibleTechModal;

export default SettingsSlice.reducer;
