import { createAsyncThunk } from "@reduxjs/toolkit";
import { useTranslation } from "react-i18next";

import {
  editPostService,
  editQuestionService,
  editRepostService,
  getConfById,
  getPostById,
  getQuestionById,
  getRepostById,
} from "@/axios/services/postsService";

interface EditPostPayload {
  id: number;
  images: string[];
  content: string;
  region: number;
}

interface EditQuestionPayload {
  id: number;
  images: string[];
  content: string;
  region: number;
  title: string;
}

interface EditRepostPayload {
  id: number;
  feed_obj_type: string;
  feed_obj_id: number;
  content: string;
  region: number;
}
const { t } = useTranslation();
export const getPostByIdThunk = createAsyncThunk(
  "posts/getPostByIdThunk",
  async (id: number) => {
    try {
      const response = await getPostById(id);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        t("error_messages.post_by_id");
    }
  },
);

export const getConfByIdThunk = createAsyncThunk(
  "posts/getConfByIdThunk",
  async (id: number) => {
    try {
      const response = await getConfById(id);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        t("error_messages.conf_by_id");
    }
  },
);

export const getRepostByIdThunk = createAsyncThunk(
  "posts/getRepostByIdThunk",
  async (id: number) => {
    try {
      const response = await getRepostById(id);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        t("error_messages.repost_by_id");
    }
  },
);
export const getQuestionByIdThunk = createAsyncThunk(
  "posts/getQuestionByIdThunk",
  async (id: number) => {
    try {
      const response = await getQuestionById(id);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        t("error_messages.question_by_id");
    }
  },
);

export const editPostThunk = createAsyncThunk(
  "posts/editPostThunk",
  async (
    { id, images, content, region }: EditPostPayload,
    { rejectWithValue },
  ) => {
    try {
      const response = await editPostService(id, images, content, region);
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message || error.message || t("error_messages.edit_post");
      return rejectWithValue(message);
    }
  },
);
export const editQuestionThunk = createAsyncThunk(
  "posts/editQuestionThunk",
  async (
    { id, title, content, images, region }: EditQuestionPayload,
    { rejectWithValue },
  ) => {
    try {
      const response = await editQuestionService(
        id,
        title,
        content,
        images,
        region,
      );
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        t("error_messages.edit_question");
      return rejectWithValue(message);
    }
  },
);

export const editRepostThunk = createAsyncThunk(
  "posts/editRepostThunk",
  async (
    { id, feed_obj_type, feed_obj_id, content, region }: EditRepostPayload,
    { rejectWithValue },
  ) => {
    try {
      const response = await editRepostService(
        id,
        feed_obj_type,
        feed_obj_id,
        content,
        region,
      );
      return response.data;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        t("error_messages.edit_repost");
      return rejectWithValue(message);
    }
  },
);
