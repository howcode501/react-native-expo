import { mixedFeed, searchPerson, searchUsername } from "@/axios/services/searchService";
import { createAsyncThunk } from '@reduxjs/toolkit';


export const searchUser = createAsyncThunk(
  'search/searchUser',
  async (query:string) => {
    try {
      const response = await searchPerson(query);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Failed to search users';
    }
  },
);

export const searchUserMention = createAsyncThunk(
  'search/searchUserMention',
  async (query:string) => {
    try {
      const response = await searchUsername(query);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Failed to search usernames';
    }
  },
);

export const getMixedFeed = createAsyncThunk(
  'search/getMixedFeed',
  async () => {
    try {
      const response = await mixedFeed();
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Failed to get feed';
    }
  },
);


