import axios from '../axios';

import { FACULTY_ENDPOINTS } from '../endpoints/facultyEndpoints';
import { IFacultyModel, IFacultyRegionModel } from '../models/facultyModel';

export const getFaculties = (data: IFacultyRegionModel) => {
  const univAction = {
    BSU: 'bsu',
    RAU: 'rau',
    'Yerevan State University': 'ysu',
    YSU: 'ysu',
  }
  return axios.get(`${FACULTY_ENDPOINTS.getFaculties}&univ=${univAction[data.univ]}&lang=${data.lang}`, {
    skipAuth: true,
  });
};
export const getPrograms = (data: IFacultyModel) => {
  
  return axios.get(
    `${FACULTY_ENDPOINTS.getPrograms}?faculty_prefix=${data.id}&stage=${data.stage}&degree=${data.degree}&lang=${data.lang}`,
    { skipAuth: true },
  );
};
