import axios from '../axios';

import { NOTIFICATIONS_ENDPOINTS } from '@/axios/endpoints/notificationsEndpoints';


export const getNotifications = (url?: string) => {
  const requestUrl = url || `${NOTIFICATIONS_ENDPOINTS.getMyNotificationsApi}?limit=10&offset=0`;
  return axios.get(requestUrl);
};

export const deleteNotification = (id:number) => {
  return axios.delete(NOTIFICATIONS_ENDPOINTS.deleteNotificationsApi(id));
};
export const makeRead = (id:number) => {
  return axios.patch(NOTIFICATIONS_ENDPOINTS.makeReadApi(id));
};
