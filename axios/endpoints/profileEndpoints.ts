export const PROFILE_ENDPOINTS = {
  getMe: `/userinfo/get_me/`,
  get_me_api: "/userinfo/get_me/",
  get_profile_api: (id: number) => `/userinfo/get_profile/${id}/`,
  getPostProfile: (id: number, limit?: number, offset?: number) => {
    const baseUrl = `/feed_posts/post/?for_profile=${id}`;
    if (limit !== undefined && offset !== undefined) {
      return `${baseUrl}&limit=${limit}&offset=${offset}`;
    }
    return baseUrl;
  },
  getRepostProfile: (id: number, limit?: number, offset?: number) => {
    const baseUrl = `/feed_reposts/repost/?for_profile=${id}`;
    if (limit !== undefined && offset !== undefined) {
      return `${baseUrl}&limit=${limit}&offset=${offset}`;
    }
    return baseUrl;
  },
  getQuestionProfile: (id: number, limit?: number, offset?: number) => {
    const baseUrl = `/feed_questions/question/?for_profile=${id}`;
    if (limit !== undefined && offset !== undefined) {
      return `${baseUrl}&limit=${limit}&offset=${offset}`;
    }
    return baseUrl;
  },
  getUnionProfile: (id: number) => `/userinfo/get_unions/${id}/`,
}

