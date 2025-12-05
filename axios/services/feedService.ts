import axios from "../axios";
import { FEED_ENDPOINTS } from "../endpoints/feedEndpoints";
import {
  IAddPost,
  IAddQuestion,
  IComment,
  IConfComment,
  IFeedReport,
  IGetAnswerById,
  IGetAnswerReplay,
  IGetReplay,
  ILike,
  ILikes,
  IPostAnswer,
  IPostAnswerReplay,
  IPostComment,
  IQuestionRate,
  IReplay,
  IRePostComment,
  IRpost,
  ISaveFeed,
} from "../models/feedModal";

export const getConfs = (url: string | null) => {
  if (url) {
    return axios.get(url);
  }
  return axios.get(FEED_ENDPOINTS.getConfs);
};
export const getMixedFeeds = (url: string | null) => {
  if (url) {
    return axios.get(url);
  }
  return axios.get(FEED_ENDPOINTS.getMixedFeeds);
};
export const postLikeAction = (data: ILike) => {
  return axios.post(FEED_ENDPOINTS.postLikeAction, data);
};
export const postSavedFeed = (data: ISaveFeed) => {
  return axios.post(FEED_ENDPOINTS.postSavedFeed, data);
};
export const deleteSavedFeed = (id: number) => {
  return axios.delete(`${FEED_ENDPOINTS.deleteSavedFeed}${id}/`);
};
export const getRepostById = (id: number) => {
  return axios.get(`${FEED_ENDPOINTS.getRepostById}${id})`);
};
export const getLikes = (data: ILikes) => {
    if (data.url) {
        return axios.get(data.url);
    }
    return axios.get(`${FEED_ENDPOINTS.getLikes}?obj=${data.type}&id=${+data.id}&limit=10&/`)
};
export const getPostComments = (data: IComment) => {
  if (data.url) {
    return axios.get(data.url);
  }
  return axios.get(`${FEED_ENDPOINTS.getPostComments}?post=${+data.id}`);
};
export const getRepostPostComments = (data: IComment) => {
    if (data.url) {
        return axios.get(data.url)
    }
    return axios.get(`${FEED_ENDPOINTS.getRepostPostComments}?repost=${+data.id}`)
};
export const getConfComments = (data: IComment) => {
  if (data.url) {
    return axios.get(data.url);
  }
  return axios.get(`${FEED_ENDPOINTS.getConfComments}?conf=${+data.id}`);
};
export const getPostReplay = (data: IGetReplay) => {
  if (data.url) {
    return axios.get(data.url);
  }
  return axios.get(
    `${FEED_ENDPOINTS.getPostReplay}?comment=${+data.id}&limit=3`,
  );
};
export const getrePostReplay = (data: IGetReplay) => {
  if (data.url) {
    return axios.get(data.url);
  }
  return axios.get(
    `${FEED_ENDPOINTS.getrePostReplay}?comment=${+data.id}&limit=3`,
  );
};
export const getConfReplay = (data: IGetReplay) => {
  if (data.url) {
    return axios.get(data.url);
  }
  return axios.get(
    `${FEED_ENDPOINTS.getConfReplay}?comment=${+data.id}&limit=3`,
  );
};
export const getAnswerById = (data: IGetAnswerById) => {
  if (data.url) {
    return axios.get(data.url);
  }
  return axios.get(`${FEED_ENDPOINTS.getAnswerById}?question=${data.id}`);
};
export const getAnswerReplay = (data: IGetAnswerReplay) => {
  if (data.url) {
    return axios.get(data.url);
  }
  return axios.get(`${FEED_ENDPOINTS.getAnswerReplay}?answer=${data.id}`);
};

export const postPostComments = (data: IPostComment) => {
  return axios.post(FEED_ENDPOINTS.postPostComments, {
    ...data,
  });
};
export const postConfComments = (data: IConfComment) => {
  return axios.post(FEED_ENDPOINTS.postConfComments, {
    ...data,
  });
};
export const postRePostComments = (data: IRePostComment) => {
  return axios.post(FEED_ENDPOINTS.postRePostComments, {
    ...data,
  });
};
export const postAnswer = (data: IPostAnswer) => {
  return axios.post(FEED_ENDPOINTS.postAnswer, {
    ...data,
  });
};
export const postAnswerReplay = (data: IPostAnswerReplay) => {
  return axios.post(FEED_ENDPOINTS.postAnswerReplay, {
    ...data,
  });
};
export const postAddPost = (data: IAddPost) => {
  return axios.post(FEED_ENDPOINTS.postAddPost, {
    ...data,
  });
};
export const postAddConf = (data: IAddPost) => {
  return axios.post(FEED_ENDPOINTS.postAddConf, {
    ...data,
  });
};
export const postAddQuestion = (data: IAddQuestion) => {
  return axios.post(FEED_ENDPOINTS.postAddQuestion, {
    ...data,
  });
};
export const postPostReplay = (data: IReplay) => {
  return axios.post(FEED_ENDPOINTS.postPostReplay, {
    ...data,
  });
};
export const postConfReplay = (data: IReplay) => {
  return axios.post(FEED_ENDPOINTS.postConfReplay, {
    ...data,
  });
};
export const postrePostReplay = (data: IReplay) => {
  return axios.post(FEED_ENDPOINTS.postrePostReplay, {
    ...data,
  });
};
export const postRepost = (data: IRpost) => {
  return axios.post(FEED_ENDPOINTS.postRepost, {
    ...data,
  });
};
export const postQuestionReact = (data: IQuestionRate) => {
  return axios.post(FEED_ENDPOINTS.postQuestionReact, {
    ...data,
  });
};

export const getPostById = (id: number) => {
  return axios.get(`${FEED_ENDPOINTS.getPostById}${id}/`);
};
export const getConfById = (id: number) => {
  return axios.get(`${FEED_ENDPOINTS.getConfById}${id}/`);
};
export const getQuestionById = (id: number) => {
  return axios.get(`${FEED_ENDPOINTS.getQuestionById}${id}/`);
};

export const deletePost = (id: number) => {
  return axios.delete(`${FEED_ENDPOINTS.deletePost}${id}/`);
};

export const deleteRepost = (id: number) => {
  return axios.delete(`${FEED_ENDPOINTS.deleteRepost}${id}/`);
};

export const deleteQuestion = (id: number) => {
  return axios.delete(`${FEED_ENDPOINTS.deleteQuestion}${id}/`);
};

// Comment/Reply CRUD operations
export const deletePostComment = (commentId: number) => {
    return axios.delete(FEED_ENDPOINTS.deletePostComment(commentId))
};

export const editPostComment = (commentId: number, content: string) => {
    return axios.patch(FEED_ENDPOINTS.editPostComment(commentId), { content })
};

export const deletePostReply = (replyId: number) => {
    return axios.delete(FEED_ENDPOINTS.deletePostReply(replyId))
};

export const editPostReply = (replyId: number, content: string) => {
    return axios.patch(FEED_ENDPOINTS.editPostReply(replyId), { content })
};

export const deleteRepostComment = (commentId: number) => {
    return axios.delete(FEED_ENDPOINTS.deleteRepostComment(commentId))
};

export const editRepostComment = (commentId: number, content: string) => {
    return axios.patch(FEED_ENDPOINTS.editRepostComment(commentId), { content })
};

export const deleteRepostReply = (replyId: number) => {
    return axios.delete(FEED_ENDPOINTS.deleteRepostReply(replyId))
};

export const editRepostReply = (replyId: number, content: string) => {
    return axios.patch(FEED_ENDPOINTS.editRepostReply(replyId), { content })
};

export const deleteConfComment = (commentId: number) => {
    return axios.delete(FEED_ENDPOINTS.deleteConfComment(commentId))
};

export const editConfComment = (commentId: number, content: string) => {
    return axios.patch(FEED_ENDPOINTS.editConfComment(commentId), { content })
};

export const deleteConfReply = (replyId: number) => {
    return axios.delete(FEED_ENDPOINTS.deleteConfReply(replyId))
};

export const editConfReply = (replyId: number, content: string) => {
    return axios.patch(FEED_ENDPOINTS.editConfReply(replyId), { content })
};

// Answer CRUD operations
export const deleteAnswer = (answerId: number) => {
    return axios.delete(FEED_ENDPOINTS.deleteAnswer(answerId))
};

export const editAnswer = (answerId: number, content: string) => {
    return axios.patch(FEED_ENDPOINTS.editAnswer(answerId), { content })
};

export const deleteAnswerReply = (replyId: number) => {
    return axios.delete(FEED_ENDPOINTS.deleteAnswerReply(replyId))
};

export const editAnswerReply = (replyId: number, content: string) => {
    return axios.patch(FEED_ENDPOINTS.editAnswerReply(replyId), { content })
};

export const postFeedReport = (data: IFeedReport) => {
  return axios.post(FEED_ENDPOINTS.postFeedReport, {
    ...data,
  });
};



