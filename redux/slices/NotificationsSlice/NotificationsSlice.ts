import { getMyNotifications } from "@/redux/slices/NotificationsSlice/asyncThunk";
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  loading: false,
  error: null,
  notifications: [] as any[],
  next: null as string | null,
  count: 0,
};

const NotificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    resetNotifications: (state) => {
      state.notifications = [];
      state.next = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getMyNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMyNotifications.fulfilled, (state, action: any) => {
        state.loading = false;

        if (action.meta.arg && action.meta.arg.url) {
          // Append next page
          state.notifications = [...state.notifications, ...(action.payload.results || [])];
        } else {
          // First page / refresh
          state.notifications = action.payload.results || [];
          // Store total count from API response
          state.count = action.payload.count || 0;
        }

        state.next = action.payload.next;
      })
      .addCase(getMyNotifications.rejected, (state, action: any) => {
        state.error = action.payload;
        state.loading = false;
      });
  },
});

export const { resetNotifications } = NotificationsSlice.actions;

export default NotificationsSlice.reducer;
