import axios from '../axios';

import { IMAGES_ENDPOINTS } from '../endpoints/imagesEndpoints';
import { IPutImage } from '../models/imagesModel';

export const postFeedPhoto = (data?: { images: string[] }) => {
  return axios.post(IMAGES_ENDPOINTS.postFeedPhoto, {
    images: data?.images || ['1024x1024'],
  });
};
export const putUploadImage = (data: IPutImage) => {
  return axios.put(data.url, data.image, {
    skipAuth: true,
    headers: {
      'Content-Type': 'image/png',
    },
  });
};
export const patchAvatar = (id: number) => {
  return axios.patch(
    `${IMAGES_ENDPOINTS.patchAvatar}${id}/`,
    {},
    {
    },
  );
};

export const deleteAvatar = (id: number) => {
  return axios.delete(`${IMAGES_ENDPOINTS.deleteAvatar}${id}/`);
};
