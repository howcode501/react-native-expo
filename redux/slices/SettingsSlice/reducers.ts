import { PayloadAction } from "@reduxjs/toolkit";
import { IInitialState } from "./types";

export const reducers = {
  setBackButton: (state: IInitialState, action: PayloadAction<boolean>) => {},

  setSavedFeedPostSaved: (
    state: IInitialState,
    action: PayloadAction<{ id: number; isSavedId: number | null | undefined }>,
  ) => {
    const { id, isSavedId } = action.payload;
    if (isSavedId === undefined || isSavedId === null) {
      // Remove the full post object from savedPosts array
      state.savedPosts = state.savedPosts.filter((post: any) => post.id !== id);
    } else {
      // Update the is_saved property of the existing post
      const existingPost = state.savedPosts.find((post: any) => post.id === id);
      if (existingPost && existingPost.is_saved) {
        existingPost.is_saved.id = isSavedId;
        existingPost.is_saved.saved = true;
      }
    }
  },

  setSavedConfSaved: (
    state: IInitialState,
    action: PayloadAction<{ id: number; isSavedId: number | null | undefined }>,
  ) => {
    const { id, isSavedId } = action.payload;
    if (isSavedId === undefined || isSavedId === null) {
      // Remove the full conf object from savedConfs array
      state.savedConfs = state.savedConfs.filter((conf: any) => conf.id !== id);
    } else {
      // Update the is_saved property of the existing conf
      const existingConf = state.savedConfs.find((conf: any) => conf.id === id);
      if (existingConf && (existingConf as any).is_saved) {
        (existingConf as any).is_saved.id = isSavedId;
        (existingConf as any).is_saved.saved = true;
      }
    }
  },

  setSavedQuestionsSaved: (
    state: IInitialState,
    action: PayloadAction<{ id: number; isSavedId: number | null | undefined }>,
  ) => {
    const { id, isSavedId } = action.payload;
    if (isSavedId === undefined || isSavedId === null) {
      // Remove the full question object from savedQuestions array
      state.savedQuestions = state.savedQuestions.filter(
        (question: any) => question.id !== id,
      );
    } else {
      // Update the is_saved property of the existing question
      const existingQuestion = state.savedQuestions.find(
        (question: any) => question.id === id,
      );
      if (existingQuestion && (existingQuestion as any).is_saved) {
        (existingQuestion as any).is_saved.id = isSavedId;
        (existingQuestion as any).is_saved.saved = true;
      }
    }
  },

  setSavedRepostSaved: (
    state: IInitialState,
    action: PayloadAction<{ id: number; isSavedId: number | null | undefined }>,
  ) => {
    const { id, isSavedId } = action.payload;
    if (isSavedId === undefined || isSavedId === null) {
      // Remove the full repost object from savedReposts array
      state.savedReposts = state.savedReposts.filter(
        (repost: any) => repost.id !== id,
      );
    } else {
      // Update the is_saved property of the existing repost
      const existingRepost = state.savedReposts.find((repost: any) => repost.id === id);
      if (existingRepost && (existingRepost as any).is_saved) {
        (existingRepost as any).is_saved.id = isSavedId;
        (existingRepost as any).is_saved.saved = true;
      }
    }
  },

  setSavedConfLikes: (state: IInitialState, action: PayloadAction<number>) => {
    const conf = state.savedConfs.find(
      (conf: any) => conf?.id === action?.payload,
    );
    if (!conf || !(conf as any)?.likes) return;

    const isLiked = (conf as any)?.likes?.is_liked;
    (conf as any).likes.is_liked = !isLiked;
    (conf as any).likes.count = (conf as any).likes.count + (isLiked ? -1 : 1);
  },
  setSavedPostLikes: (state: IInitialState, action: PayloadAction<number>) => {
    const post = state.savedPosts.find(
      (post: any) => post?.id === action?.payload,
    );
    if (!post || !(post as any)?.likes) return;

    const isLiked = (post as any)?.likes?.is_liked;
    (post as any).likes.is_liked = !isLiked;
    (post as any).likes.count = (post as any).likes.count + (isLiked ? -1 : 1);
  },
  setSavedRepostLikes: (state: IInitialState, action: PayloadAction<number>) => {
    const repost = state.savedReposts.find(
      (repost: any) => repost?.id === action?.payload,
    );
    if (!repost || !(repost as any)?.likes) return;

    const isLiked = (repost as any)?.likes?.is_liked;
    (repost as any).likes.is_liked = !isLiked;
    (repost as any).likes.count = (repost as any).likes.count + (isLiked ? -1 : 1);
  },
  updateSavedRepostContent: (
    state: IInitialState,
    action: PayloadAction<{ repostId: number; content: string }>,
  ) => {
    const { repostId, content } = action.payload;
    const repost = state.savedReposts.find(
      (item: any) => item.id === repostId,
    );
    if (repost) {
      (repost as any).content = content;
    }
  },
  setSavedQuestionVoteUpdate: (
    state: IInitialState,
    action: PayloadAction<{ id: number; rating: any }>,
  ) => {
    const feedToUpdate = state.savedQuestions.find(
      (question: any) => question.id === action.payload.id,
    );
    if (feedToUpdate) {
      (feedToUpdate as any).rating = action.payload.rating;
    }
  },
  setVisibleTechModal: (state: IInitialState, action: PayloadAction<boolean>) => {
    state.visibleTechModal = action.payload;
  }
};
