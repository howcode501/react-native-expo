import {
    block,
    deleteAccount,
    getBlacklist,
    getConfidentiality,
    reportTechProblem,
    resetUsername,
    savedFeed,
    setUserBio,
    setUserInfo,
    setUserPassword,
    suspendAccount,
    unBlock,
    updateConfidentialitySetting,
} from "@/axios/services/settingsService";
import { STORAGE } from "@/constants/keys/storage";
import { setProfileInfo } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { getTokenSecure } from "@/utils/secureStoreUtil";
import { createAsyncThunk } from "@reduxjs/toolkit";

export const setBio = createAsyncThunk(
  "settings/setBio",
  async (bio: string, { dispatch, getState, rejectWithValue }) => {
    try {
      const state: any = getState();
      const currentProfileInfo = state.profileReducer.profileInfo;
      const response = await setUserBio(bio);

      dispatch(
        setProfileInfo({
          ...currentProfileInfo,
          bio_info: response.data.bio_info,
        }),
      );

      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message || error.message || "Failed to set bio";
      return rejectWithValue(message);
    }
  },
);

export const setUserMainInfo = createAsyncThunk(
  "settings/setUserMainInfo",
  async (
    payload: { date_of_bird: string; region: number },
    { rejectWithValue, getState, dispatch },
  ) => {
    try {
      const state: any = getState();
      const currentProfileInfo = state.profileReducer.profileInfo;
      const { date_of_bird, region } = payload;
      const response = await setUserInfo(date_of_bird, region);
      dispatch(
        setProfileInfo({
          ...currentProfileInfo,
          date_of_birth: response.data.date_of_birth,
        }),
      );

      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to update user info";
      return rejectWithValue(message);
    }
  },
);

export const setNewUsername = createAsyncThunk(
  "settings/setUsername",
  async (username: string, { dispatch, getState, rejectWithValue }) => {
    try {
      const state: any = getState();
      const currentProfileInfo = state.profileReducer.profileInfo;
      const response = await resetUsername(username);

      // dispatch(setProfileInfo({
      //   ...currentProfileInfo,
      //   username: response.data.bio_info,
      // }));

      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to reset username";
      return rejectWithValue(message);
    }
  },
);

export const setUserNewPassword = createAsyncThunk(
  "settings/setUserNewPassword",
  async (
    payload: { new_password: string; current_password: string },
    { rejectWithValue },
  ) => {
    try {
      const { new_password, current_password } = payload;

      const response = await setUserPassword(new_password, current_password);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to reset password";
      return rejectWithValue(message);
    }
  },
);
export const deleteUserAccount = createAsyncThunk(
  "settings/deleteUserAccount",
  async (
    payload: { password: string; reason: string; refresh_token: string },
    { rejectWithValue },
  ) => {
    try {
      const { password, reason } = payload;
      const refresh_token = await getTokenSecure(STORAGE.secureRefreshToken);
      const response = await deleteAccount(password, reason, refresh_token!);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to reset password";
      return rejectWithValue(message);
    }
  },
);

export const deactivateAccount = createAsyncThunk(
  "settings/deactivateAccount",
  async (
    payload: { reason: string; duration: number },
    { rejectWithValue },
  ) => {
    try {
      const { reason, duration } = payload;
      const response = await suspendAccount(reason, duration);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to deactivate account";
      return rejectWithValue(message);
    }
  },
);
export const getUserBlackList = createAsyncThunk(
  "settings/getUserBlackList",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getBlacklist();
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to deactivate account";
      return rejectWithValue(message);
    }
  },
);
export const blockUser = createAsyncThunk(
  "settings/blockUser",
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await block(id);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to block account";
      return rejectWithValue(message);
    }
  },
);

export const unBlockUser = createAsyncThunk(
  "settings/unBlockUser",
  async (id: number, { rejectWithValue }) => {
    try {
      await unBlock(id);
      return id;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to unblock account";
      return rejectWithValue(message);
    }
  },
);

export const setConfidentialitySetting = createAsyncThunk(
  "settings/setConfidentialitySetting",
  async (payload: Record<string, "AU" | "AF" | "OM">, { rejectWithValue }) => {
    try {
      const response = await updateConfidentialitySetting(payload);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to update confidentiality settings";
      return rejectWithValue(message);
    }
  },
);

export const getConfidentialitySettings = createAsyncThunk(
  "settings/getConfidentialitySettings",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getConfidentiality();
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to update confidentiality settings";
      return rejectWithValue(message);
    }
  },
);

export const reportProblem = createAsyncThunk(
  "settings/reportProblem",
  async (payload: any, { rejectWithValue }) => {
    try {
      const response = await reportTechProblem(payload);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to update confidentiality settings";
      return rejectWithValue(message);
    }
  },
);

export const getSavedFeed = createAsyncThunk(
  "settings/getSavedFeed",
  async (
    {
      type,
      limit = 10,
      offset = 0,
    }: {
      type: "post" | "question" | "conf" | "repost";
      limit?: number;
      offset?: number;
    },
    { rejectWithValue },
  ) => {
    try {
      const response = await savedFeed({ type, limit, offset });
      return { type, data: response.data };
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to get saved feed";
      return rejectWithValue(message);
    }
  },
);
