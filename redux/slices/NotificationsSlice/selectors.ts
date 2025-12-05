import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '@/redux/Store';
import { parseISO, isToday, isYesterday, differenceInCalendarDays } from 'date-fns';

export const selectNotifications = (state: RootState) =>
  state.notificationsReducer.notifications;

export const selectNotificationsNext = (state: RootState) =>
  state.notificationsReducer.next;

export const selectNotificationsError = (state: RootState) =>
  state.notificationsReducer.error;

export const selectLoading = (state: RootState) =>
  state.notificationsReducer.loading;

export const selectTotalCount = (state: RootState) =>
  state.notificationsReducer.count;

export const selectNotificationsGrouped = createSelector(
  [selectNotifications],
  (notifications) => {
    const newNotifications: typeof notifications = [];
    const today: typeof notifications = [];
    const yesterday: typeof notifications = [];
    const last7Days: typeof notifications = [];
    const earlier: typeof notifications = [];

    notifications.forEach((ntf) => {
      const date = parseISO(ntf.created_date.toString());

      // Add to "New" section if unread
      if (!ntf.read) {
        newNotifications.push(ntf);
      }

      // Also add to time-based sections
      if (isToday(date)) {
        today.push(ntf);
      } else if (isYesterday(date)) {
        yesterday.push(ntf);
      } else if (differenceInCalendarDays(new Date(), date) <= 7) {
        last7Days.push(ntf);
      } else {
        earlier.push(ntf);
      }
    });

    return { 
      newNotifications, 
      today, 
      yesterday, 
      last7Days, 
      earlier 
    };
  }
);
