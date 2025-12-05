import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  acceptRequest, cancelRequest,
  declineRequest,
  getReceivedRequests,
  getSuggestedUsers,
  sendRequest
} from '@/axios/services/networkService';

export const getReceivedFriendRequests = createAsyncThunk(
  'network/getReceivedFriendRequests',
  async () => {
    try {
      const response = await getReceivedRequests();
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Failed to get received requests';
    }
  },
);


export const acceptFriendRequest = createAsyncThunk(
  'network/acceptFriendRequest',
  async (id:number) => {
    try {
      const response = await acceptRequest(id);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Failed to accept requests';
    }
  },
);
export const declineFriendRequest = createAsyncThunk(
  'network/declineFriendRequest',
  async (id:number) => {
    try {
      const response = await declineRequest(id);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Failed to decline requests';
    }
  },
);

export const getSuggestedPeople = createAsyncThunk(
  'network/getSuggestedPeople',
  async () => {
    try {
      const response = await getSuggestedUsers();
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Failed to get received requests';
    }
  },
);

export const sendFriendRequest = createAsyncThunk(
  'network/sendFriendRequest',
  async (id:number) => {
    try {
      const response = await sendRequest(id);
      return {
        id,
        requestId: response.data.id
      };
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Failed to send request';
    }
  },
);
export const cancelFriendRequest = createAsyncThunk(
  'network/cancelFriendRequest',
  async (request_id:number) => {
    try {
      const response = await cancelRequest(request_id);
      return response.data
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Failed to sencanceld request';
    }
  },
);
