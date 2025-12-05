import { createAsyncThunk } from '@reduxjs/toolkit';
import {deleteNotification, getNotifications, makeRead} from "@/axios/services/notificationsService";

export const getMyNotifications = createAsyncThunk(
  'notifications/getMyNotifications',
  async (arg: { url?: string } | undefined, { rejectWithValue }) => {
    try {
      const response = await getNotifications(arg?.url);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Failed to get notifications';
      return rejectWithValue(message);
    }
  },
);


export const deleteMyNotification = createAsyncThunk(
  'notifications/deleteMyNotification',
  async (id:number) => {
    try {
      const response = await deleteNotification(id);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Failed to delete notification';
    }
  },
);
export const makeReadNotification = createAsyncThunk(
  'notifications/makeReadNotification',
  async (id:number) => {
    try {
      const response = await makeRead(id);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Failed to make read';
    }
  },
);

