import { PayloadAction } from '@reduxjs/toolkit';
import { IInitialState } from './types';

export const reducers = {
  setBackButton: (state: IInitialState, action: PayloadAction<boolean>) => {
    // existing logic for back button if needed
  },

  setRequestAccepted: (state: IInitialState, action: PayloadAction<number>) => {
    const index = state.receivedRequests.findIndex(
      (request) => request.id === action.payload
    );
    if (index !== -1) {
      state.receivedRequests[index].accepted = true;
    }
  },
  removeRequest: (state: IInitialState, action: PayloadAction<number>) => {
    state.receivedRequests = state.receivedRequests.filter(
      (request) => request.id !== action.payload
    );
  },
  setSuggestedUserAdded: (state: IInitialState, action: PayloadAction<number>) => {
    const index = state.suggestedUsers.findIndex(
      (user) => user.id === action.payload
    );
    if (index !== -1) {
      state.suggestedUsers[index].fr_request_status = "sent";
    }
  },
  setSuggestedUserRequestCanceled: (state: IInitialState, action: PayloadAction<number>) => {
    const index = state.suggestedUsers.findIndex(
      (user) => user.id === action.payload
    );
    if (index !== -1) {
      state.suggestedUsers[index].fr_request_status = null;
      state.suggestedUsers[index].requestId = null;
    }
  },
};
