import axios from '../axios';
import { SETTINGS_ENDPOINTS } from '../endpoints/settingsEndpints';
import { ITechReport } from '../models/settingsModel';

export const getLanguage = () => {
  return axios.get(SETTINGS_ENDPOINTS.getLanguageApi);
};

export const setUserBio = (bio: string) => {
  return axios.patch(SETTINGS_ENDPOINTS.setBioApi, { new_bio: bio });
};

export const getBlacklist = () => {
  return axios.get(SETTINGS_ENDPOINTS.getBlacklistApi);
};
export const setUserInfo = (new_date_of_birth: string, new_region: number) => {
  return axios.patch(SETTINGS_ENDPOINTS.setUserMainInfoApi, {
    new_date_of_birth,
    new_region,
  });
};
export const resetUsername = (username: string) => {
  return axios.patch(SETTINGS_ENDPOINTS.resetUsernameApi, {
    new_username: username,
  });
};
export const setUserPassword = (
  new_password: string,
  current_password: string,
) => {
  return axios.post(SETTINGS_ENDPOINTS.resetPasswordApi, {
    new_password: new_password,
    current_password: current_password,
  });
};
export const deleteAccount = (
  password: string,
  reason: string,
  refresh_token: string,
) => {
  return axios.patch(SETTINGS_ENDPOINTS.deleteAccountApi, {
    password: password,
    reason: reason,
    refresh_token: refresh_token,
  });
};
export const suspendAccount = (reason: string, duration: number) => {
  return axios.patch(SETTINGS_ENDPOINTS.deactivateAccountApi, {
    reason: reason,
    duration: duration,
    status: 'inactive',
  });
};
export const block = (id: number) => {
  return axios.patch(SETTINGS_ENDPOINTS.blockUserApi(id), {});
};

export const unBlock = (id: number) => {
  return axios.patch(SETTINGS_ENDPOINTS.unBlockUser(id));
};
export const updateConfidentialitySetting = (
  payload: Record<string, 'AU' | 'AF' | 'OM'>,
) => {
  return axios.patch(SETTINGS_ENDPOINTS.confidentialityApi, payload);
};
export const getConfidentiality = () => {
  return axios.get(SETTINGS_ENDPOINTS.getConfidentialityApi);
};

export const reportTechProblem = (payload: any) => {
  return axios.post(SETTINGS_ENDPOINTS.reportProblemApi, payload);
};

export const postTechReport = (data: ITechReport) => {
  return axios.post(SETTINGS_ENDPOINTS.postTechReport, data);
};
export const savedFeed = (params: { type: string; limit?: number; offset?: number }) => {
  return axios.get(SETTINGS_ENDPOINTS.savedFeedApi, { params });
};
