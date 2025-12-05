import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { IInitialState } from './types';
import { reducers } from './reducers';
import {getReceivedFriendRequests, getSuggestedPeople, sendFriendRequest} from '@/redux/slices/NetworkSlice/asyncthunk';

const initialState: IInitialState = {
  loading: false,
  error: null,
  receivedRequests: [],
  suggestedUsers:[]
};

const NetworkSlice = createSlice({
  name: 'network',
  initialState,
  reducers: reducers,
  extraReducers: (builder) => {
    builder
      .addCase(getReceivedFriendRequests.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getReceivedFriendRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.receivedRequests = action.payload.map((req: any) => ({
          ...req,
          accepted: false,
        }));
      })
      .addCase(getReceivedFriendRequests.rejected, (state, action) => {
        state.error = action.payload;
        state.loading = false;
      })
    .addCase(getSuggestedPeople.pending, (state, action) => {
      state.loading = true;
      state.error = null;
    })
      .addCase(getSuggestedPeople.fulfilled, (state, action) => {
        state.loading = false;
        state.suggestedUsers = action.payload.results.map((req: any) => ({
          ...req,
          requestId: null,
        }));
      })
      .addCase(getSuggestedPeople.rejected, (state, action) => {
        state.error = action.payload;
        state.loading = false;
      })
    .addCase(sendFriendRequest.pending, (state, action) => {
      state.loading = true;
      state.error = null;
    })
      .addCase(sendFriendRequest.fulfilled, (state, action) => {
        state.loading = false;
        const { id, requestId } = action.payload;

        const index = state.suggestedUsers.findIndex((user) => user.id === id);

        if (index !== -1) {
          state.suggestedUsers[index].requestId = requestId;
          state.suggestedUsers[index].fr_request_status = "sent";
        }
      })
      .addCase(sendFriendRequest.rejected, (state, action) => {
        state.error = action.payload;
        state.loading = false;
      });
  },
});

export const {setRequestAccepted,removeRequest,setSuggestedUserAdded,setSuggestedUserRequestCanceled} = NetworkSlice.actions;
export const selectSettingsError = (state: any) => state.networkReducer.error;
export const selectLoading = (state: any) => state.networkReducer.loading;
export const selectReceivedRequests = (state: any) =>
  state.networkReducer.receivedRequests;
export const selectSuggestedUsers = (state: any) =>
  state.networkReducer.suggestedUsers;


export default NetworkSlice.reducer;
