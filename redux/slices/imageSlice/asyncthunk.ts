import { IFacultyModel, IFacultyRegionModel } from '@/axios/models/facultyModel';
import { getFaculties, getPrograms } from '@/axios/services/facultyService';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const getFacultiesThunk = createAsyncThunk(
  'faculty/getFaculties',
  async (data: IFacultyRegionModel, { rejectWithValue }) => {
    try {
      const response = await getFaculties(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);
export const getProgramsThunk = createAsyncThunk(
  'faculty/getPrograms',
  async (data: IFacultyModel, { rejectWithValue }) => {
    try {
      const response = await getPrograms(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);
