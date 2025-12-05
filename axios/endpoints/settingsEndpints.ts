export let SETTINGS_ENDPOINTS: {
  getLanguageApi: string;
  setBioApi: string;
  setUserMainInfoApi: string;
  resetUsernameApi: string;
  resetPasswordApi: string;
  deleteAccountApi: string;
  deactivateAccountApi: string;
  getBlacklistApi: string;
  blockUserApi: (id: number) => string;
  unBlockUser: (id: number) => string;
  confidentialityApi: string;
  getConfidentialityApi: string;
  reportProblemApi: string;
  savedFeedApi: string;
  postTechReport: string;
};
SETTINGS_ENDPOINTS = {
  getLanguageApi: '/userinfo/lang/',
  setBioApi: '/user_set/bio/',
  setUserMainInfoApi: '/user_set/main_info/',
  resetUsernameApi: '/security/reset_username/',
  resetPasswordApi: '/security/reset_password/',
  deleteAccountApi: '/security/delete_user/',
  deactivateAccountApi: '/user_set/status/',
  getBlacklistApi: '/user/my_blacklist/',
  blockUserApi: (id: number) => `/user/add_blacklisted/${id}/`,
  unBlockUser: (id: number) => `/user/delete_blacklisted/${id}/`,
  confidentialityApi: '/user_set/confidential/',
  getConfidentialityApi: '/userinfo/conf_settings',
  reportProblemApi: '/feedback/tech_report/',
  savedFeedApi:"/user/saved_feed/",
  postTechReport:"/feedback/tech_report/",
};
