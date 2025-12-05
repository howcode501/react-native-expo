export let SEARCH_ENDPOINTS : {
  searchUserApi:(query:string) => string,
  searchUsernameApi:(query:string) => string,
  getMixedFeedApi:string
};
SEARCH_ENDPOINTS = {
  searchUserApi:(query:string) => `/search/user/${query}/`,
  searchUsernameApi:(query:string) => `/search/username/${query}/`,
  getMixedFeedApi:`/mixed_feed/feed/`
};
