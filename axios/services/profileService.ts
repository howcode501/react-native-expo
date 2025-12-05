

import axios from '../axios';
import { PROFILE_ENDPOINTS } from '../endpoints/profileEndpoints';
import { IProfilePosts } from '../models/profileModels';

export const getMe = () => {
  return axios.get(PROFILE_ENDPOINTS.getMe)
};



const get_me = () => {
  return axios.get(PROFILE_ENDPOINTS.get_me_api);
};
const get_profile = (id: number) => {
  return axios.get(PROFILE_ENDPOINTS.get_profile_api(id));
};
const getPostProfile = (data: IProfilePosts) => {
  if (data.url) {
    return axios.get(data.url)
  }
  return axios.get(PROFILE_ENDPOINTS.getPostProfile(data.id, data.limit, data.offset));
};
const getUnionProfile = (data: IProfilePosts) => {
  if (data.url) {
    return axios.get(data.url)
  }
  return axios.get(PROFILE_ENDPOINTS.getUnionProfile(data.id));
};
const getQuestionProfile = (data: IProfilePosts) => {

  if (data.url) {
    return axios.get(data.url)
  }
  return axios.get(PROFILE_ENDPOINTS.getQuestionProfile(data.id, data.limit, data.offset));
};
const getRepostProfile = (data: IProfilePosts) => {
  if (data.url) {
    return axios.get(data.url)
  }
  return axios.get(PROFILE_ENDPOINTS.getRepostProfile(data.id, data.limit, data.offset));
};

export { get_me, get_profile, getPostProfile, getQuestionProfile, getRepostProfile, getUnionProfile };

