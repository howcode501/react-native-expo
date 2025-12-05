export let POSTS_ENDPOINTS: {
  getPostByIdApi: (id: number) => string;
  getConfByIdApi: (id: number) => string;
  getRepostByIdApi: (id: number) => string;
  getQuestionByIdApi: (id: number) => string;
};

POSTS_ENDPOINTS = {
  getPostByIdApi: (id: number) => `/feed_posts/post/${id}/`,
  getConfByIdApi: (id: number) => `/feed_confs/conf/${id}/`,
  getRepostByIdApi: (id: number) => `/feed_reposts/repost/${id}/`,
  getQuestionByIdApi: (id: number) => `/feed_questions/question/${id}/`,
};
