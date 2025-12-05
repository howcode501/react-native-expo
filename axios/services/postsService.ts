import axios from "../axios";

import { POSTS_ENDPOINTS } from "@/axios/endpoints/postsEndpoints";

export const getPostById = (id: number) => {
  return axios.get(POSTS_ENDPOINTS.getPostByIdApi(id));
};
export const getConfById = (id: number) => {
  return axios.get(POSTS_ENDPOINTS.getConfByIdApi(id));
};

export const getRepostById = (id: number) => {
  return axios.get(POSTS_ENDPOINTS.getRepostByIdApi(id));
};
export const getQuestionById = (id: number) => {
  return axios.get(POSTS_ENDPOINTS.getQuestionByIdApi(id));
};
export const editPostService = (
  id: number,
  images: string[],
  content: string,
  region: number,
) => {
  return axios.patch(POSTS_ENDPOINTS.getPostByIdApi(id), {
    images,
    content,
    region,
  });
};

export const editQuestionService = (
  id: number,
  title: string,
  content: string,
  images: string[],
  region: number,
) => {
  return axios.patch(POSTS_ENDPOINTS.getQuestionByIdApi(id), {
    title,
    content,
    images,
    region,
  });
};
export const editRepostService = (
  id: number,
  feed_obj_type: string,
  feed_obj_id: number,
  content: string,
  region: number,
) => {
  return axios.patch(POSTS_ENDPOINTS.getRepostByIdApi(id), {
    feed_obj_type,
    feed_obj_id,
    content,
    region,
  });
};
