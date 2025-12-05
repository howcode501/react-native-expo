import { IProfilePosts } from '@/axios/models/profileModels';
import { get_me, get_profile, getPostProfile, getQuestionProfile, getRepostProfile, getUnionProfile } from '@/axios/services/profileService';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const getMe = createAsyncThunk(
  'profile/getMe',
  async (_, { rejectWithValue }) => {
    try {
      const response = await get_me();
      return response.data;
    } catch (error: any) {
      // Check if it's an authentication error
      if (error.name === 'AuthenticationError' || error.response?.status === 401) {
        return rejectWithValue({
          message: error.message,
          isAuthError: true,
          status: error.response?.status || 401
        });
      }
      return rejectWithValue({
        message: error.message,
        isAuthError: false,
        status: error.response?.status
      });
    }
  },
);

export const getMyProfile = createAsyncThunk(
  'profile/getMyProfile',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await get_profile(id);
     
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);

export const getOtherUserProfile = createAsyncThunk(
  'profile/getOtherUserProfile',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await get_profile(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);

export const getPostProfileThunk = createAsyncThunk(
  'profile/getPostProfile',
  async (data: IProfilePosts, { rejectWithValue }) => {
    try {
      const response = await getPostProfile(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);
export const getUnionProfileThunk = createAsyncThunk(
  'profile/getUnionProfile',
  async (data: IProfilePosts, { rejectWithValue }) => {
    try {
      const response = await getUnionProfile(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);
export const getQuestionProfileThunk = createAsyncThunk(
  'profile/getQuestionProfile',
  async (data: IProfilePosts, { rejectWithValue }) => {
    try {
      const response = await getQuestionProfile(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);
export const getRepostProfileThunk = createAsyncThunk(
  'profile/getRepostProfile',
  async (data: IProfilePosts, { rejectWithValue }) => {
    try {
      const response = await getRepostProfile(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);

// Thunks for current user's own profile (to avoid data mixing)
export const getMyPostProfileThunk = createAsyncThunk(
  'profile/getMyPostProfile',
  async (data: IProfilePosts, { rejectWithValue }) => {
    try {
      const response = await getPostProfile(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);

export const getMyUnionProfileThunk = createAsyncThunk(
  'profile/getMyUnionProfile',
  async (data: IProfilePosts, { rejectWithValue }) => {
    try {
      const response = await getUnionProfile(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);

export const getMyQuestionProfileThunk = createAsyncThunk(
  'profile/getMyQuestionProfile',
  async (data: IProfilePosts, { rejectWithValue }) => {
    try {
      const response = await getQuestionProfile(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);

export const getMyRepostProfileThunk = createAsyncThunk(
  'profile/getMyRepostProfile',
  async (data: IProfilePosts, { rejectWithValue }) => {
    try {
      const response = await getRepostProfile(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);
