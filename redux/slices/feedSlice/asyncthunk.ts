import { IComment, IGetReplay, ILikes } from "@/axios/models/feedModal";
import {
    getConfComments,
    getConfReplay,
    getConfs,
    getLikes,
    getMixedFeeds,
    getPostComments,
    getPostReplay,
    getRepostPostComments,
    getrePostReplay,
} from "@/axios/services/feedService";
import { createAsyncThunk } from "@reduxjs/toolkit";

export const getConfsThunk = createAsyncThunk(
  "feed/getConfs",
  async (url: string | null, { rejectWithValue }) => {
    try {
      const response = await getConfs(url);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);
export const getCommentsThunk = createAsyncThunk(
  "feed/getComments",
  async (data: IComment, { rejectWithValue }) => {
    try {
      const response = await getPostComments(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);
export const getRepostPostCommentsThunk = createAsyncThunk(
  "feed/getRepostPostComments",
  async (data: IComment, { rejectWithValue }) => {
    try {
      const response = await getRepostPostComments(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);
export const getConfCommentsThunk = createAsyncThunk(
  "feed/getConfCommentsThunk",
  async (data: IComment, { rejectWithValue }) => {
    try {
      const response = await getConfComments(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);
export const refreshMixedFeedsThunk = createAsyncThunk(
  "feed/refreshMixedFeeds",
  async (_, { rejectWithValue, dispatch }) => {
    try {
      dispatch({ type: "feed/setRefreshing", payload: true });
      const response = await getMixedFeeds(null);
      dispatch({ type: "feed/setRefreshing", payload: false });
      return response.data;
    } catch (error: any) {
      dispatch({ type: "feed/setRefreshing", payload: false });
      return rejectWithValue(error.message);
    }
  },
);

export const refreshConfsThunk = createAsyncThunk(
  "feed/refreshConfs",
  async (_, { rejectWithValue, dispatch }) => {
    try {
      dispatch({ type: "feed/setConfRefreshing", payload: true });
      const response = await getConfs(null);
      dispatch({ type: "feed/setConfRefreshing", payload: false });
      return response.data;
    } catch (error: any) {
      dispatch({ type: "feed/setConfRefreshing", payload: false });
      return rejectWithValue(error.message);
    }
  },
);

export const getMixedFeedsThunk = createAsyncThunk(
  "feed/getMixedFeeds",
  async (url: string | null, { rejectWithValue }) => {
    try {
      if (__DEV__) {
        console.log('📡 Fetching mixed feeds with URL:', url || 'initial');
      }
      const response = await getMixedFeeds(url);
      if (__DEV__) {
        console.log('✅ Received mixed feeds:', {
          count: response.data.results?.length,
          next: response.data.next,
          previous: response.data.previous
        });
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);
export const getLikesThunk = createAsyncThunk(
  "feed/getLikes",
  async (data: ILikes, { rejectWithValue }) => {
    try {
      const response = await getLikes(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);
export const getPostReplayThunk = createAsyncThunk(
  "feed/getPostReplay",
  async (data: IGetReplay, { rejectWithValue }) => {
    try {
      const response = await getPostReplay(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);
export const getrePostReplayThunk = createAsyncThunk(
  "feed/getrePostReplay",
  async (data: IGetReplay, { rejectWithValue }) => {
    try {
      const response = await getrePostReplay(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);
export const getConfReplayThunk = createAsyncThunk(
  "feed/getConfReplay",
  async (data: IGetReplay, { rejectWithValue }) => {
    try {
      const response = await getConfReplay(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);
