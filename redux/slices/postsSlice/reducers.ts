import { PayloadAction } from "@reduxjs/toolkit";
import { IInitialState } from "./types";

export const reducers = {
  setBackButton: (state: IInitialState, action: PayloadAction<boolean>) => {
    // existing logic for back button if needed
  },
  setPostLiked: (
    state: IInitialState,
    action: PayloadAction<{ id: number; isLiked: boolean }>,
  ) => {
    const post = state.postById as any;
    if (!post || post.id !== action.payload.id) return;

    // Initialize likes object if it doesn't exist
    if (!post.likes) {
      post.likes = { count: 0, is_liked: false };
    }

    const liked = action.payload.isLiked;

    // Update like count
    if (liked) {
      post.likes.count += 1; // user liked
      post.likes.is_liked = true;
    } else {
      post.likes.count -= 1; // user unliked
      post.likes.is_liked = false;
    }

    if (post.likes.count < 0) post.likes.count = 0;
  },
  setRepostLiked: (
    state: IInitialState,
    action: PayloadAction<{ id: number; isLiked: boolean }>,
  ) => {
    const repost = state.repostById as any;
    if (!repost || repost.id !== action.payload.id) return;

    // Initialize likes object if it doesn't exist
    if (!repost.likes) {
      repost.likes = { count: 0, is_liked: false };
    }

    const liked = action.payload.isLiked;

    // Update like count
    if (liked) {
      repost.likes.count += 1; // user liked
      repost.likes.is_liked = true;
    } else {
      repost.likes.count -= 1; // user unliked
      repost.likes.is_liked = false;
    }

    if (repost.likes.count < 0) repost.likes.count = 0;
  },
  setPostSaved: (
    state: IInitialState,
    action: PayloadAction<{ id: number; isSavedId: number | null }>,
  ) => {
    const post = state.postById as any;
    if (post && post.id === action.payload.id) {
      if (action.payload.isSavedId) {
        post.is_saved = {
          saved: true,
          id: action.payload.isSavedId,
        };
      } else {
        post.is_saved = {
          saved: false,
          id: null,
        };
      }
    }
  },
  setRepostSaved: (
    state: IInitialState,
    action: PayloadAction<{ id: number; isSavedId: number | null }>,
  ) => {
    const repost = state.repostById as any;
    if (repost && repost.id === action.payload.id) {
      if (action.payload.isSavedId) {
        repost.is_saved = {
          saved: true,
          id: action.payload.isSavedId,
        };
      } else {
        repost.is_saved = {
          saved: false,
          id: null,
        };
      }
    }
  },
  setConfLiked: (
    state: IInitialState,
    action: PayloadAction<{ id: number; isLiked: boolean }>,
  ) => {
    const conf = state.confById as any;
    if (conf && conf.id === action.payload.id) {
      // Initialize likes object if it doesn't exist
      if (!conf.likes) {
        conf.likes = { count: 0, is_liked: false };
      }
      
      conf.likes.count += action.payload.isLiked ? -1 : 1;
      conf.likes.is_liked = !action.payload.isLiked;
      
      if (conf.likes.count < 0) conf.likes.count = 0;
    }
  },
  setConfSavedState: (
    state: IInitialState,
    action: PayloadAction<{ id: number; isSavedId: number | null }>,
  ) => {
    const conf = state.confById as any;
    if (conf && conf.id === action.payload.id) {
      if (action.payload.isSavedId) {
        conf.is_saved = {
          saved: true,
          id: action.payload.isSavedId,
        };
      } else {
        conf.is_saved = {
          saved: false,
          id: null,
        };
      }
    }
  },
  setUpdateQuestionByIdVote: (
    state: IInitialState,
    action: PayloadAction<{ id: number; rating: any }>,
  ) => {
    const question = state.questionById as any;
    if (question && question.id === action.payload.id) {
      question.rating = action.payload.rating;
    }
  },
  setQuestionSavedState: (
    state: IInitialState,
    action: PayloadAction<{ id: number; isSavedId?: number | null }>,
  ) => {
    const question = state.questionById as any;
    if (question.id && question.id === action.payload.id) {
      if (action.payload.isSavedId) {
        question.is_saved = {
          saved: true,
          id: action.payload.isSavedId,
        };
      } else {
        question.is_saved = {
          saved: false,
          id: null,
        };
      }
    }
  },
};
