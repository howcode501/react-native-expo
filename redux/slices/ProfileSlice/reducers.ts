import { PayloadAction } from '@reduxjs/toolkit';
import { IInitialState, IProfileInfo } from './types';

export const reducers = {
  setBackButton: (state: IInitialState, action: PayloadAction<boolean>) => { },

  setProfileInfo: (
    state: IInitialState,
    action: PayloadAction<IProfileInfo | null>,
  ) => {
    state.profileInfo = action.payload;
  },
  setCleanProfilePosts: (state: IInitialState) => {
    state.profilePosts = null;
    state.profileQuestions = null;
    state.profileReposts = null;
  },
  setUpdateProfileQuestionVote: (state: IInitialState, action: PayloadAction<{ id: number; rating: any }>) => {
    if (!state.profileQuestions || !state.profileQuestions.results) return;
    const feedToUpdate = state.profileQuestions.results.find((feed: any) => feed.id === action.payload.id);
    if (feedToUpdate) {
      feedToUpdate.rating = action.payload.rating;
    }
  },
  setCleanProfileUnions: (state: IInitialState) => {
    state.profileUnions = null;
  },
  setCleanAllProfileData: (state: IInitialState) => {
    state.otherUserProfileInfo = null;
    state.profilePosts = null;
    state.profileQuestions = null;
    state.profileReposts = null;
    state.profileUnions = null;
  },
  setCleanMyProfilePosts: (state: IInitialState) => {
    state.myProfilePosts = null;
    state.myProfileQuestions = null;
    state.myProfileReposts = null;
  },
  setCleanMyProfileUnions: (state: IInitialState) => {
    state.myProfileUnions = null;
  },
  setCleanAllMyProfileData: (state: IInitialState) => {
    state.profileInfo = null;
    state.myProfilePosts = null;
    state.myProfileQuestions = null;
    state.myProfileReposts = null;
    state.myProfileUnions = null;
  },
  setUpdateProfilePostLike: (state: IInitialState, action: PayloadAction<number>) => {
    if (!state.profilePosts || !state.profilePosts.results) return;
    const post = state.profilePosts.results.find(
      (feed: any) => feed.id === action.payload,
    );
    if (!post) return;
    if (!post.likes) {
      post.likes = { count: 0, is_liked: false };
    }
    const isLiked = post.likes.is_liked;
    post.likes.is_liked = !isLiked;
    if (isLiked) {
      post.likes.count = post.likes.count - 1;
    } else {
      post.likes.count = post.likes.count + 1;
    }
    if (post.likes.count < 0) post.likes.count = 0;
  },
  setUpdateProfileRepostLike: (state: IInitialState, action: PayloadAction<number>) => {
    if (!state.profileReposts || !state.profileReposts.results) return;
    const repost = state.profileReposts.results.find(
      (feed: any) => feed.id === action.payload,
    );
    if (!repost) return;
    if (!repost.likes) {
      repost.likes = { count: 0, is_liked: false };
    }
    const isLiked = repost.likes.is_liked;
    repost.likes.is_liked = !isLiked;
    if (isLiked) {
      repost.likes.count = repost.likes.count - 1;
    } else {
      repost.likes.count = repost.likes.count + 1;
    }
    if (repost.likes.count < 0) repost.likes.count = 0;
  },
  setUpdateProfilePostSavedState: (
    state: IInitialState,
    action: PayloadAction<{
      id: number;
      isSavedId: number | null | undefined;
    }>,
  ) => {
    const { id, isSavedId } = action.payload;
    const post = state.profilePosts?.results?.find((feed: any) => feed.id === id);
    if (post && post.is_saved) {
      // Set saved state based on whether isSavedId exists (not toggle)
      post.is_saved.saved = isSavedId !== null && isSavedId !== undefined;
      post.is_saved.id = isSavedId;
    }
  },
  setUpdateProfileRepostSavedState: (
    state: IInitialState,
    action: PayloadAction<{
      id: number;
      isSavedId: number | null | undefined;
    }>,
  ) => {
    const { id, isSavedId } = action.payload;
    const repost = state.profileReposts?.results?.find((feed: any) => feed.id === id);
    if (repost && repost.is_saved) {
      // Set saved state based on whether isSavedId exists (not toggle)
      repost.is_saved.saved = isSavedId !== null && isSavedId !== undefined;
      repost.is_saved.id = isSavedId;
    }
  },
  setUpdateProfileQuestionSavedState: (
    state: IInitialState,
    action: PayloadAction<{
      id: number;
      isSavedId: number | null | undefined;
    }>,
  ) => {
    const { id, isSavedId } = action.payload;
    const question = state.profileQuestions?.results?.find((feed: any) => feed.id === id);
    if (question && question.is_saved) {
      // Set saved state based on whether isSavedId exists (not toggle)
      question.is_saved.saved = isSavedId !== null && isSavedId !== undefined;
      question.is_saved.id = isSavedId;
    }
  },
  // New reducers for "My Profile" (current user's own profile)
  setUpdateMyProfilePostLike: (state: IInitialState, action: PayloadAction<number>) => {
    if (!state.myProfilePosts || !state.myProfilePosts.results) return;
    const post = state.myProfilePosts.results.find(
      (feed: any) => feed.id === action.payload,
    );
    if (!post) return;
    if (!post.likes) {
      post.likes = { count: 0, is_liked: false };
    }
    const isLiked = post.likes.is_liked;
    post.likes.is_liked = !isLiked;
    if (isLiked) {
      post.likes.count = post.likes.count - 1;
    } else {
      post.likes.count = post.likes.count + 1;
    }
    if (post.likes.count < 0) post.likes.count = 0;
  },
  setUpdateMyProfileRepostLike: (state: IInitialState, action: PayloadAction<number>) => {
    if (!state.myProfileReposts || !state.myProfileReposts.results) return;
    const repost = state.myProfileReposts.results.find(
      (feed: any) => feed.id === action.payload,
    );
    if (!repost) return;
    if (!repost.likes) {
      repost.likes = { count: 0, is_liked: false };
    }
    const isLiked = repost.likes.is_liked;
    repost.likes.is_liked = !isLiked;
    if (isLiked) {
      repost.likes.count = repost.likes.count - 1;
    } else {
      repost.likes.count = repost.likes.count + 1;
    }
    if (repost.likes.count < 0) repost.likes.count = 0;
  },
  setUpdateMyProfileQuestionVote: (state: IInitialState, action: PayloadAction<{ id: number; rating: any }>) => {
    if (!state.myProfileQuestions || !state.myProfileQuestions.results) return;
    const feedToUpdate = state.myProfileQuestions.results.find((feed: any) => feed.id === action.payload.id);
    if (feedToUpdate) {
      feedToUpdate.rating = action.payload.rating;
    }
  },
  // Actions for updating saved states in current user's own profile
  setUpdateMyProfilePostSavedState: (
    state: IInitialState,
    action: PayloadAction<{
      id: number;
      isSavedId: number | null | undefined;
    }>,
  ) => {
    const { id, isSavedId } = action.payload;
    const post = state.myProfilePosts?.results?.find((feed: any) => feed.id === id);
    if (post && post.is_saved) {
      // Set saved state based on whether isSavedId exists (not toggle)
      post.is_saved.saved = isSavedId !== null && isSavedId !== undefined;
      post.is_saved.id = isSavedId;
    }
  },
  setUpdateMyProfileRepostSavedState: (
    state: IInitialState,
    action: PayloadAction<{
      id: number;
      isSavedId: number | null | undefined;
    }>,
  ) => {
    const { id, isSavedId } = action.payload;
    const repost = state.myProfileReposts?.results?.find((feed: any) => feed.id === id);
    if (repost && repost.is_saved) {
      // Set saved state based on whether isSavedId exists (not toggle)
      repost.is_saved.saved = isSavedId !== null && isSavedId !== undefined;
      repost.is_saved.id = isSavedId;
    }
  },
  setUpdateMyProfileQuestionSavedState: (
    state: IInitialState,
    action: PayloadAction<{
      id: number;
      isSavedId: number | null | undefined;
    }>,
  ) => {
    const { id, isSavedId } = action.payload;
    const question = state.myProfileQuestions?.results?.find((feed: any) => feed.id === id);
    if (question && question.is_saved) {
      // Set saved state based on whether isSavedId exists (not toggle)
      question.is_saved.saved = isSavedId !== null && isSavedId !== undefined;
      question.is_saved.id = isSavedId;
    }
  },
  setOtherUserProfileInfo: (
    state: IInitialState,
    action: PayloadAction<IProfileInfo | null>,
  ) => {
    state.otherUserProfileInfo = action.payload;
  },
  updateMyProfileRepostContent: (
    state: IInitialState,
    action: PayloadAction<{ repostId: number; content: string }>,
  ) => {
    const { repostId, content } = action.payload;
    const repost = state.myProfileReposts?.results?.find(
      (item: any) => item.id === repostId,
    );
    if (repost) {
      repost.content = content;
    }
  },
  clearUnreadNotifications: (state: IInitialState) => {
    if (state.myInfo) {
      (state.myInfo as any).unread_notifs = false;
    }
  },
  clearFriendRequestBadge: (state: IInitialState) => {
    if (state.myInfo) {
      (state.myInfo as any).has_friend_request = false;
    }
  },
};