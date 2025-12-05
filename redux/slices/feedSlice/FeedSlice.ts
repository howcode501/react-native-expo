import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import {
    getCommentsThunk,
    getConfCommentsThunk,
    getConfsThunk,
    getLikesThunk,
    getMixedFeedsThunk,
    getPostReplayThunk,
    getRepostPostCommentsThunk,
    refreshConfsThunk,
    refreshMixedFeedsThunk,
} from "./asyncthunk";
import { reducers } from "./reducers";
import { IInitialState } from "./types";

const initialState: IInitialState = {
  loading: false,
  confLoading: false,
  feedLoading: false,
  refreshing: false,
  confRefreshing: false,
  error: null,
  confs: null,
  mixedFeeds: null,
  likes: [],
  comments: null,
  postId: null,
  feedTypeObj: null,
  answers: { results: [], count: 0 },
};

const FeedSlice = createSlice({
  name: "feed",
  initialState,
  reducers: reducers,
  extraReducers: (builder) => {
    builder
      .addCase(getConfsThunk.pending, (state) => {
        state.confLoading = true;
      })
      .addCase(getConfsThunk.fulfilled, (state, action: PayloadAction<any>) => {
        state.confs = {
          ...action.payload,
          results: [...(state.confs?.results || []), ...(action.payload.results || [])],
        };
        state.confLoading = false;
      })
      .addCase(getConfsThunk.rejected, (state) => {
        state.confLoading = false;
      })
      .addCase(getMixedFeedsThunk.pending, (state) => {
        state.feedLoading = true;
      })
      .addCase(
        getMixedFeedsThunk.fulfilled,
        (state, action: PayloadAction<any>) => {
          // Get existing results and new results
          const existingResults = state.mixedFeeds?.results || [];
          const newResults = action.payload.results || [];
          
          // Create a Set of existing IDs for fast lookup
          const existingIds = new Set(existingResults.map((item: any) => item.id));
          
          // Filter out any duplicate items from new results
          const uniqueNewResults = newResults.filter((item: any) => !existingIds.has(item.id));
          
          // Only add truly new items
          state.mixedFeeds = {
            ...action.payload,
            results: [
              ...existingResults,
              ...uniqueNewResults,
            ],
          };
          
          // Debug logging for duplicate detection
          if (__DEV__ && newResults.length !== uniqueNewResults.length) {
            const duplicateIds = newResults
              .filter((item: any) => existingIds.has(item.id))
              .map((item: any) => item.id);
            
            console.warn('🚨 DUPLICATE ITEMS DETECTED AND FILTERED:', {
              totalNewItems: newResults.length,
              uniqueNewItems: uniqueNewResults.length,
              duplicatesFiltered: newResults.length - uniqueNewResults.length,
              duplicateIds: duplicateIds.slice(0, 5), // Show first 5 IDs
              nextUrl: action.payload.next,
              totalItemsAfter: existingResults.length + uniqueNewResults.length
            });
            
            // If ALL items are duplicates, it means the API is returning the same page
            if (uniqueNewResults.length === 0) {
              console.error('⚠️ ALL ITEMS WERE DUPLICATES - API PAGINATION ISSUE');
              console.log('📊 Diagnostic Info:', {
                currentTotalItems: existingResults.length,
                nextUrl: action.payload.next,
                previousUrl: action.payload.previous,
                count: action.payload.count,
                duplicateIds: duplicateIds
              });
            }
          }
          
          state.feedLoading = false;
        },
      )
      .addCase(getMixedFeedsThunk.rejected, (state) => {
        state.feedLoading = false;
      })
      .addCase(refreshMixedFeedsThunk.pending, (state) => {
        state.refreshing = true;
      })
      .addCase(
        refreshMixedFeedsThunk.fulfilled,
        (state, action: PayloadAction<any>) => {
          // Replace the entire feed data with fresh data
          state.mixedFeeds = action.payload;
          state.refreshing = false;
        },
      )
      .addCase(refreshMixedFeedsThunk.rejected, (state) => {
        state.refreshing = false;
      })
      .addCase(refreshConfsThunk.pending, (state) => {
        state.confRefreshing = true;
      })
      .addCase(
        refreshConfsThunk.fulfilled,
        (state, action: PayloadAction<any>) => {
          // Replace the entire conf data with fresh data
          state.confs = action.payload;
          state.confRefreshing = false;
        },
      )
      .addCase(refreshConfsThunk.rejected, (state) => {
        state.confRefreshing = false;
      })
      .addCase(getLikesThunk.fulfilled, (state, action: PayloadAction<any>) => {
        if (action.payload.results && Array.isArray(action.payload.results)) {
          // If it's a paginated response, append to existing likes
          state.likes = {
            ...action.payload,
            results: [...(state.likes?.results || []), ...(action.payload.results || [])],
          };
        } else {
          // If it's just an array, wrap it in pagination format
          state.likes = {
            results: action.payload,
            next: null,
            previous: null,
            count: action.payload.length
          };
        }
      })
      .addCase(
        getCommentsThunk.fulfilled,
        (state, action: PayloadAction<any>) => {
          const prev = state.comments?.results ?? [];
          const incoming = action.payload?.results ?? [];
          const merged = [...prev, ...incoming].map((comment: any) => ({
            ...comment,
            replies: {
              count: comment?.replies?.count ?? 0,
              results: [],
              next: null,
              previous: null,
            },
          }));
          state.comments = {
            ...state.comments,
            ...action.payload,
            results: merged,
          };
        },
      )
      .addCase(
        getRepostPostCommentsThunk.fulfilled,
        (state, action: PayloadAction<any>) => {
          const prev = state.comments?.results ?? [];
          const incoming = action.payload?.results ?? [];
          const merged = [...prev, ...incoming].map((comment: any) => ({
            ...comment,
            replies: {
              count: comment?.replies?.count ?? 0,
              results: [],
              next: null,
              previous: null,
            },
          }));
          state.comments = {
            ...state.comments,
            ...action.payload,
            results: merged,
          };
        },
      )
      .addCase(
        getConfCommentsThunk.fulfilled,
        (state, action: PayloadAction<any>) => {
          const prev = state.comments?.results ?? [];
          const incoming = action.payload?.results ?? [];
          const merged = [...prev, ...incoming].map((comment: any) => ({
            ...comment,
            replies: {
              count: comment?.replies?.count ?? 0,
              results: [],
              next: null,
              previous: null,
            },
          }));
          state.comments = {
            ...state.comments,
            ...action.payload,
            results: merged,
          };
        },
      )
      .addCase(
        getPostReplayThunk.fulfilled,
        (state, action: PayloadAction<any>) => {
          const res = state.comments.results.find(
            (comment: any) =>
              comment.id == action?.payload?.results[0]?.comment,
          );
        },
      );
  },
});

export const {
  setUpdateConfLike,
  setUpdateFeedLike,
  setUpdateConfSavedState,
  setCleanLikes,
  setCleanComments,
  setUpdateComments,
  setPostId,
  setAddFeedCommentCount,
  setUpdateCommentsLike,
  setUpdateFeedSavedState,
  setCleanConf,
  setUpdateConf,
  setCleanFeed,
  setUpdateMixedFeed,
  setFeedTypeObj,
  setUpdateMixedFeedQuestionVote,
  setAddConfCommentCount,
  setAnswers,
  setAnswerReplies,
  setUpdateAnswerQuestionVote,
  setAddAnswer,
  setAddAnswerReply,
  setRefreshing,
  setConfRefreshing,
  setUpdatedCommentReplies,
  setUpdateCommentReplayLike,
  setAddCommentReply,
  setEditComment,
  setEditReply,
  setDeleteComment,
  setDeleteReply,
  setEditAnswer,
  setEditAnswerReply,
  setDeleteAnswer,
  setDeleteAnswerReply,
  setUpdateAnswerReplyLike,
  updateRepostContent,
} = FeedSlice.actions;

export const selectConfs = (state: any) => state.feedReducer.confs;
export const selectMixedFeeds = (state: any) => state.feedReducer.mixedFeeds;
export const selectConfLoading = (state: any) => state.feedReducer.confLoading;
export const selectFeedLoading = (state: any) => state.feedReducer.feedLoading;
export const selectRefreshing = (state: any) => state.feedReducer.refreshing;
export const selectConfRefreshing = (state: any) =>
  state.feedReducer.confRefreshing;
export const selectLikes = (state: any) => state.feedReducer.likes;
export const selectComments = (state: any) => state.feedReducer.comments;
export const selectPostId = (state: any) => state.feedReducer.postId;
export const selectFeedTypeObj = (state: any) => state.feedReducer.feedTypeObj;
export const selectAnswers = (state: any) => state.feedReducer.answers;

export default FeedSlice.reducer;
