import { getTokenSecure } from '@/utils/secureStoreUtil';
import axios from '../axios';

import { STORAGE } from '@/constants/keys/storage';
import { AUTH_ENDPOINTS } from '../endpoints/authEndpoints';
import {
  ILoginModel,
  IPersonalInformation,
  ISecuritySignUp,
  ISignUpModel,
} from '../models/authModel';

const postLogin = (userData: ILoginModel) => {
  return axios.post(AUTH_ENDPOINTS.login, userData, {
    skipAuth: true,
  });
};

const postSignUpEmail = (signUpData: ISignUpModel) => {
  return axios.post(AUTH_ENDPOINTS.signUp, signUpData, {
    skipAuth: true,
  });
};
const postConfirmSignUp = async (code: string) => {
  const token = await getTokenSecure(STORAGE.secureToken);
  return axios.post(
    AUTH_ENDPOINTS.confirmSignUp,
    {
      token,
      conf_code: code,
    },
    {
      skipAuth: true,
    },
  );
};
const postPersonalSignUp = async (data: IPersonalInformation) => {
  const token = await getTokenSecure(STORAGE.secureToken);
  return axios.post(
    AUTH_ENDPOINTS.personalSignUp,
    {
      token,
      ...data,
    },
    {
      skipAuth: true,
    },
  );
};
const postSecuritySignUp = async (data: ISecuritySignUp) => {
  const token = await getTokenSecure(STORAGE.secureToken);
  return axios.post(
    AUTH_ENDPOINTS.securitySignUp,
    {
      token,
      ...data,
    },
    {
      skipAuth: true,
    },
  );
};
const postSignupEducation = async (id: number) => {
  const token = await getTokenSecure(STORAGE.secureToken);
  return axios.post(
    AUTH_ENDPOINTS.postSignupEducation,
    {
      token,
      region: id,
    },
    {
      skipAuth: true,
    },
  );
};
const postForgetPassword = async (email: string) => {
  
  const response = await axios.post(
    AUTH_ENDPOINTS.postForgetPassword,
    {
      email: email,
    },
    {
      skipAuth: true,
    },
  );
  
  return response;
};
const postForgetPasswordVerification = async (code: string) => {
  const token = await getTokenSecure(STORAGE.secureToken);
  return axios.post(
    AUTH_ENDPOINTS.postForgetPasswordVerification,
    {
      token,
      conf_code: code,
    },
    {
      skipAuth: true,
    },
  );
};
const postForgetNewPassword = async (password: string) => {
  const token = await getTokenSecure(STORAGE.secureToken);
  return axios.post(
    AUTH_ENDPOINTS.postForgetNewPassword,
    {
      token,
      new_password: password,
    },
    {
      skipAuth: true,
    },
  );
};

const postLogout = async () => {
  // Get the current refresh token at request time to handle token refresh scenarios
  let refreshToken = await getTokenSecure(STORAGE.secureRefreshToken);
  
  if (!refreshToken) {
    throw new Error('No refresh token available for logout');
  }
  
  try {
    return await axios.patch(
      AUTH_ENDPOINTS.logout,
      {
        refresh_token: refreshToken,
      },
    );
  } catch (error: any) {
    // If we get "Token is blacklisted", try to refresh tokens and retry once
    if (error.response?.status === 400 && 
        error.response?.data?.error === 'Token is blacklisted') {
      
      try {
        // Import checkRefreshToken to refresh tokens
        const { checkRefreshToken } = await import('@/helpers/splashScreen/checkToken');
        await checkRefreshToken();
        
        // Get the new refresh token after refresh
        const newRefreshToken = await getTokenSecure(STORAGE.secureRefreshToken);
        
        if (newRefreshToken && newRefreshToken !== refreshToken) {
          return await axios.patch(
            AUTH_ENDPOINTS.logout,
            {
              refresh_token: newRefreshToken,
            },
          );
        }
      } catch (refreshError) {
        // Fall through to throw original error
      }
    }
    
    // Re-throw the original error
    throw error;
  }
};

export {
  postConfirmSignUp, postForgetNewPassword, postForgetPassword,
  postForgetPasswordVerification, postLogin, postLogout, postPersonalSignUp,
  postSecuritySignUp,
  postSignupEducation, postSignUpEmail
};

