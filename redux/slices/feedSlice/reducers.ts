import { PayloadAction } from "@reduxjs/toolkit";
import { IDataAddedAnswer, IInitialState } from "./types";

export const reducers = {
  setRefreshing: (state: IInitialState, action: PayloadAction<boolean>) => {
    state.refreshing = action.payload;
  },
  setConfRefreshing: (state: IInitialState, action: PayloadAction<boolean>) => {
    state.confRefreshing = action.payload;
  },
  setUpdateConfLike: (state: IInitialState, action: PayloadAction<number>) => {
    const conf = state.confs?.results?.find(
      (conf: any) => conf.id === action.payload,
    );
    if (!conf || !conf.likes) return;
    
    const isLiked = conf.likes.is_liked;
    conf.likes.is_liked = !isLiked;
    if (isLiked) {
      conf.likes.count = conf.likes.count - 1;
    } else {
      conf.likes.count = conf.likes.count + 1;
    }
  },
  setUpdateFeedLike: (state: IInitialState, action: PayloadAction<number>) => {
    const feed = state.mixedFeeds.results.find(
      (feed: any) => feed.id === action.payload,
    );
    if (!feed) return;

    // Initialize likes object if it doesn't exist
    if (!feed.likes) {
      feed.likes = { count: 0, is_liked: false };
    }

    const isLiked = feed.likes.is_liked;
    feed.likes.is_liked = !isLiked;
    if (isLiked) {
      feed.likes.count = feed.likes.count - 1;
    } else {
      feed.likes.count = feed.likes.count + 1;
    }

    if (feed.likes.count < 0) feed.likes.count = 0;
  },
  setAddFeedCommentCount: (
    state: IInitialState,
    action: PayloadAction<number>,
  ) => {
    const feed = state.mixedFeeds.results.find(
      (feed: any) => feed.id === action.payload,
    );
    if (feed) {
      feed.comments_count = feed.comments_count + 1;
    }
  },
  setAddConfCommentCount: (
    state: IInitialState,
    action: PayloadAction<number>,
  ) => {
    const conf = state.confs?.results?.find(
      (conf: any) => conf.id === action.payload,
    );
    if (conf && typeof conf.comments_count === 'number') {
      conf.comments_count = conf.comments_count + 1;
    }
  },
  setUpdateConfSavedState: (
    state: IInitialState,
    action: PayloadAction<{
      id: number;
      isSavedId: number | null | undefined;
    }>,
  ) => {
    const { id, isSavedId } = action.payload;
    const conf = state.confs?.results?.find((conf: any) => conf.id === id);
    if (conf && conf.is_saved) {
      // Set saved state based on whether isSavedId exists (not toggle)
      conf.is_saved.saved = isSavedId !== null && isSavedId !== undefined;
      conf.is_saved.id = isSavedId;
    }
  },
  setUpdateFeedSavedState: (
    state: IInitialState,
    action: PayloadAction<{
      id: number;
      isSavedId: number | null | undefined;
    }>,
  ) => {
    const { id, isSavedId } = action.payload;
    const feed = state.mixedFeeds?.results?.find((feed: any) => feed.id === id);
    if (feed && feed.is_saved) {
      // Set saved state based on whether isSavedId exists (not toggle)
      feed.is_saved.saved = isSavedId !== null && isSavedId !== undefined;
      feed.is_saved.id = isSavedId;
    }
  },
  setCleanLikes: (state: IInitialState) => {
    state.likes = null;
  },

  setCleanComments: (state: IInitialState) => {
    state.comments = null;
  },
  setUpdateComments: (state: IInitialState, action: PayloadAction<any>) => {
    state.comments.results = [action.payload, ...state.comments.results];
  },
  setUpdateCommentsLike: (
    state: IInitialState,
    action: PayloadAction<number>,
  ) => {
    const comment = state.comments?.results?.find(
      (comment: any) => comment.id === action.payload,
    );

    if (comment && comment.likes) {
      // Добавим проверку, что комментарий найден
      const wasLiked = comment.likes.is_liked;
      comment.likes.is_liked = !wasLiked;
      comment.likes.count += wasLiked ? -1 : 1; // Если был лайк, отнимаем 1, иначе прибавляем 1
    }
  },
  setUpdatedCommentReplies: (
    state: IInitialState,
    action: PayloadAction<{ commentId: number; newReply: any }>,
  ) => {
    const { commentId, newReply } = action.payload;

    const comment = state.comments.results.find(
      (comment: any) => comment.id === commentId,
    );
    if (comment) {
      comment.replies = newReply;
    }
  },
  setPostId: (state: IInitialState, action: PayloadAction<number | null>) => {
    state.postId = action.payload;
  },
  setFeedTypeObj: (
    state: IInitialState,
    action: PayloadAction<string | null>,
  ) => {
    state.feedTypeObj = action.payload;
  },
  setCleanFeed: (state: IInitialState) => {
    state.mixedFeeds = { results: [] };
  },
  setCleanConf: (state: IInitialState) => {
    state.confs = { results: [] };
  },
  setUpdateConf: (state: IInitialState, action: PayloadAction<any>) => {
    // Add new conf dynamically (same pattern as posts)
    const normalizedConf = {
      ...action.payload,
      is_saved: action.payload.is_saved || { saved: false, id: null },
      likes: action.payload.likes || { count: 0, is_liked: false },
      comments_count: action.payload.comments_count || 0,
      reposts_count: action.payload.reposts_count || 0,
    };
    if (!state.confs) {
      state.confs = { results: [normalizedConf] };
    } else {
      state.confs.results = [normalizedConf, ...state.confs.results];
    }
  },
  setUpdateMixedFeed: (state: IInitialState, action: PayloadAction<any>) => {
    // Normalize the post data to ensure all required fields exist
    const normalizedPost = {
      ...action.payload,
      // Ensure is_saved exists with proper structure
      is_saved: action.payload.is_saved || { saved: false, id: null },
      // Ensure likes exists with proper structure  
      likes: action.payload.likes || { count: 0, is_liked: false },
      // Ensure counts exist
      comments_count: action.payload.comments_count || 0,
      reposts_count: action.payload.reposts_count || 0,
      // Determine feed_type: check if it has 'title' (question) or default to 'post'
      feed_type: action.payload.feed_type || (action.payload.title ? 'question' : 'post'),
    };
    state.mixedFeeds.results = [normalizedPost, ...state.mixedFeeds.results];
  },
  setUpdateMixedFeedQuestionVote: (
    state: IInitialState,
    action: PayloadAction<{ id: number; rating: any }>,
  ) => {
    const feedToUpdate = state.mixedFeeds.results.find(
      (feed: any) => feed.id === action.payload.id,
    );
    if (feedToUpdate) {
      feedToUpdate.rating = action.payload.rating;
    }
  },
  setAnswers: (state: IInitialState, action: PayloadAction<any>) => {
    state.answers = action.payload;
  },
  setAnswerReplies: (
    state: IInitialState,
    action: PayloadAction<{ answerId: number; replies: any }>,
  ) => {
    const { answerId, replies } = action.payload;

    const answer = state.answers.results.find(
      (answer: any) => +answer.id === answerId,
    );

    if (answer) {
      answer.replies = replies;
    }
  },
  setAddAnswer: (
    state: IInitialState,
    action: PayloadAction<IDataAddedAnswer>,
  ) => {
    const { data, images } = action.payload;
    state.answers.results = [
      {
        ...data,
        images: images,
      },
      ...state.answers.results,
    ];
  },

  setUpdateAnswerQuestionVote: (
    state: IInitialState,
    action: PayloadAction<{ id: number; rating: any }>,
  ) => {
    const feedToUpdate = state.answers.results.find(
      (feed: any) => feed.id === action.payload.id,
    );
    if (feedToUpdate) {
      feedToUpdate.rating = action.payload.rating;
    }
  },
  setAddAnswerReply: (
    state: IInitialState,
    action: PayloadAction<{ answerId: number; reply: any }>,
  ) => {
    const { answerId, reply } = action.payload;

    const answer = state.answers.results.find(
      (answer: any) => +answer.id === answerId, // Convert string id to number for comparison
    );

    if (answer) {
      // Initialize replies structure if it doesn't exist
      if (!answer.replies) {
        answer.replies = { results: [], count: 0 };
      }
      if (!answer.replies.results) {
        answer.replies.results = [];
      }

      // Add the new reply (Immer will handle immutability)
      answer.replies.results.unshift(reply);
      answer.replies.count = (answer.replies.count || 0) + 1;
    }
  },
  setUpdateCommentReplayLike: (
    state: IInitialState,
    action: PayloadAction<{ commentId: number; replyId: number }>,
  ) => {
    const { commentId, replyId } = action.payload;
    const comment = state.comments?.results?.find(
      (comment: any) => comment.id === commentId,
    );
    if (comment && comment.replies?.results) {
      const reply = comment.replies.results.find(
        (reply: any) => reply.id === replyId,
      );

      if (reply && reply.likes) {
        const wasLiked = reply.likes.is_liked;
        reply.likes.is_liked = !wasLiked;
        reply.likes.count += wasLiked ? -1 : 1;
      }
    }
  },
  setAddCommentReply: (
    state: IInitialState,
    action: PayloadAction<{ commentId: number; reply: any }>,
  ) => {
    const { commentId, reply } = action.payload;

    const comment = state.comments.results.find(
      (comment: any) => comment.id === commentId,
    );

    if (comment) {

      // Initialize replies structure if it doesn't exist
      if (!comment.replies) {
        comment.replies = { results: [], count: 0 };
      }
      if (!comment.replies.results) {
        comment.replies.results = [];
      }

      // Add the new reply (Immer will handle immutability)
      comment.replies.results.unshift(reply);
      comment.replies.count = (comment.replies.count || 0) + 1;
    } else {
    }
  },
  setEditComment: (
    state: IInitialState,
    action: PayloadAction<{ commentId: number; content: string }>,
  ) => {
    const { commentId, content } = action.payload;
    const comment = state.comments.results.find(
      (comment: any) => comment.id === commentId,
    );
    if (comment) {
      comment.content = content;
    }
  },
  setEditReply: (
    state: IInitialState,
    action: PayloadAction<{
      commentId: number;
      replyId: number;
      content: string;
    }>,
  ) => {
    const { commentId, replyId, content } = action.payload;
    const comment = state.comments.results.find(
      (comment: any) => comment.id === commentId,
    );
    if (comment) {
      const reply = comment.replies.results.find(
        (reply: any) => reply.id === replyId,
      );
      if (reply) {
        reply.content = content;
      }
    }
  },
  setDeleteComment: (state: IInitialState, action: PayloadAction<number>) => {
    const commentId = action.payload;
    state.comments.results = state.comments.results.filter(
      (comment: any) => comment.id !== commentId,
    );
    // Decrease comment count in the feed item
    if (state.postId) {
      const feed = state.mixedFeeds?.results?.find(
        (feed: any) => feed.id === state.postId,
      );
      if (feed && feed.comments_count > 0) {
        feed.comments_count -= 1;
      }
      const conf = state.confs?.results?.find(
        (conf: any) => conf.id === state.postId,
      );
      if (conf && conf.comments_count > 0) {
        conf.comments_count -= 1;
      }
    }
  },
  setDeleteReply: (
    state: IInitialState,
    action: PayloadAction<{ commentId: number; replyId: number }>,
  ) => {
    const { commentId, replyId } = action.payload;
    const comment = state.comments.results.find(
      (comment: any) => comment.id === commentId,
    );
    if (comment) {
      comment.replies.results = comment.replies.results.filter(
        (reply: any) => reply.id !== replyId,
      );
      // Decrease replies count
      if (comment.replies.count > 0) {
        comment.replies.count -= 1;
      }
    }
  },
  updateRepostContent: (
    state: IInitialState,
    action: PayloadAction<{ repostId: number; content: string }>,
  ) => {
    const { repostId, content } = action.payload;
    const repost = state.mixedFeeds.results.find(
      (item: any) => item.id === repostId,
    );
    if (repost) {
      repost.content = content;
    }
  },
  // Answer CRUD operations
  setEditAnswer: (
    state: IInitialState,
    action: PayloadAction<{ answerId: number; content: string }>,
  ) => {
    const { answerId, content } = action.payload;
    const answer = state.answers.results.find(
      (answer: any) => answer.id === answerId,
    );
    if (answer) {
      answer.content = content;
    }
  },
  setEditAnswerReply: (
    state: IInitialState,
    action: PayloadAction<{
      answerId: number;
      replyId: number;
      content: string;
    }>,
  ) => {
    const { answerId, replyId, content } = action.payload;
    const answer = state.answers.results.find(
      (answer: any) => answer.id === answerId,
    );
    if (answer && answer.replies) {
      const reply = answer.replies.results.find(
        (reply: any) => reply.id === replyId,
      );
      if (reply) {
        reply.content = content;
      }
    }
  },
  setDeleteAnswer: (state: IInitialState, action: PayloadAction<number>) => {
    const answerId = action.payload;
    state.answers.results = state.answers.results.filter(
      (answer: any) => answer.id !== answerId,
    );
    // Decrease answer count in the feed item
    if (state.postId) {
      const question = state.mixedFeeds?.results?.find(
        (feed: any) => feed.id === state.postId,
      );
      if (question && question.answers_count > 0) {
        question.answers_count -= 1;
      }
    }
  },
  setDeleteAnswerReply: (
    state: IInitialState,
    action: PayloadAction<{ answerId: number; replyId: number }>,
  ) => {
    const { answerId, replyId } = action.payload;
    const answer = state.answers.results.find(
      (answer: any) => answer.id === answerId,
    );
    if (answer && answer.replies) {
      answer.replies.results = answer.replies.results.filter(
        (reply: any) => reply.id !== replyId,
      );
      // Decrease replies count
      if (answer.replies.count > 0) {
        answer.replies.count -= 1;
      }
    }
  },
  setUpdateAnswerReplyLike: (
    state: IInitialState,
    action: PayloadAction<{ answerId: number; replyId: number }>,
  ) => {
    const { answerId, replyId } = action.payload;
    const answer = state.answers?.results?.find(
      (answer: any) => answer.id === answerId,
    );
    if (answer && answer.replies?.results) {
      const reply = answer.replies.results.find(
        (reply: any) => reply.id === replyId,
      );

      if (reply && reply.likes) {
        const wasLiked = reply.likes.is_liked;
        reply.likes.is_liked = !wasLiked;
        reply.likes.count += wasLiked ? -1 : 1;
      }
    }
  },
};
