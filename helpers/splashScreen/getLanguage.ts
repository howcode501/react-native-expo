import * as SecureStore from 'expo-secure-store';
import { getLanguageApp } from '../../../path/redux/reducers/profileSlice/profileSlice';

export const getLanguage = async (dispatch, selectedLanguage, setLanguage) => {
  const accessToken = await SecureStore.getItemAsync('access_token');

  if (accessToken) {
    try {
      const res = await dispatch(getLanguageApp(selectedLanguage)).unwrap();
      setLanguage(res.preferred_language);
    } catch (error) {
    }
  }
};
