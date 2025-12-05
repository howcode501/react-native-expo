import { NOTIFICATIONS_ENDPOINTS } from '@/axios/endpoints/notificationsEndpoints';
import axios from '../axios';

export const setNotificationToken = (token: string) => {
  return axios.patch(NOTIFICATIONS_ENDPOINTS.setTokenApi, {
    token
  });
};