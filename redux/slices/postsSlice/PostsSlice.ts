import {
    getConfByIdThunk,
    getPostByIdThunk,
    getQuestionByIdThunk,
    getRepostByIdThunk,
} from "@/redux/slices/postsSlice/asyncThunk";
import { createSlice } from "@reduxjs/toolkit";
import { reducers } from "./reducers";
import { IInitialState } from "./types";

const initialState: IInitialState = {
  loading: false,
  error: null,
  postById: {},
  confById: {},
  repostById: {},
  questionById: {},
};

const PostsSlice = createSlice({
  name: "posts",
  initialState,
  reducers: reducers,
  extraReducers: (builder) => {
    builder
      .addCase(getPostByIdThunk.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPostByIdThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.postById = action.payload;
      })
      .addCase(getPostByIdThunk.rejected, (state, action) => {
        state.error = action.payload;
        state.loading = false;
      })
      .addCase(getConfByIdThunk.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getConfByIdThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.confById = action.payload;
      })
      .addCase(getConfByIdThunk.rejected, (state, action) => {
        state.error = action.payload;
        state.loading = false;
      })
      .addCase(getRepostByIdThunk.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRepostByIdThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.repostById = action.payload;
      })
      .addCase(getRepostByIdThunk.rejected, (state, action) => {
        state.error = action.payload;
        state.loading = false;
      })
      .addCase(getQuestionByIdThunk.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getQuestionByIdThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.questionById = action.payload;
      })
      .addCase(getQuestionByIdThunk.rejected, (state, action) => {
        state.error = action.payload;
        state.loading = false;
      });
  },
});

export const {
  setPostLiked,
  setRepostLiked,
  setConfLiked,
  setConfSavedState,
  setUpdateQuestionByIdVote,
  setQuestionSavedState,
  setPostSaved,
  setRepostSaved,
} = PostsSlice.actions;
export const selectSettingsError = (state: any) => state.postsReducer.error;
export const selectLoading = (state: any) => state.postsReducer.loading;
export const selectPostById = (state: any) => state.postsReducer.postById;
export const selectConfById = (state: any) => state.postsReducer.confById;
export const selectRepostById = (state: any) => state.postsReducer.repostById;
export const selectQuestionById = (state: any) =>
  state.postsReducer.questionById;

export default PostsSlice.reducer;
