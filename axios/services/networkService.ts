import axios from '../axios';

import { NETWORK_ENDPOINTS } from '@/axios/endpoints/networkEndpoints';

export const getReceivedRequests = () => {
  return axios.get(NETWORK_ENDPOINTS.getReceivedRequestsApi);
};
export const getSuggestedUsers = () => {
  return axios.get(NETWORK_ENDPOINTS.getSuggestedUsersApi);
};
export const acceptRequest = (id:number) => {
  return axios.patch(NETWORK_ENDPOINTS.acceptRequestApi(id));
};
export const declineRequest = (id:number) => {
  return axios.patch(NETWORK_ENDPOINTS.declineRequestApi(id));
};
export const sendRequest = (id:number) => {
  return axios.post(NETWORK_ENDPOINTS.sendRequestApi(id));
};
export const cancelRequest = (request_id:number) => {
  return axios.post(NETWORK_ENDPOINTS.cancelRequestApi(request_id));
};
export const deleteFriend = (pair_id:number) => {
  return axios.delete(NETWORK_ENDPOINTS.deleteFriendApi(pair_id));
};
