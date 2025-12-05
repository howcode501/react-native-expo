import axios from '../axios';

import { SEARCH_ENDPOINTS } from '@/axios/endpoints/searchEndpoints';

export const searchPerson = (query:string) => {
  return axios.get(SEARCH_ENDPOINTS.searchUserApi(query));
};

export const searchUsername = (query:string) => {
  return axios.get(SEARCH_ENDPOINTS.searchUsernameApi(query));
};

export const mixedFeed = () => {
  return axios.get(SEARCH_ENDPOINTS.getMixedFeedApi);
};
