import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { IInitialState } from './types';
import { reducers } from './reducers';
import { getFacultiesThunk, getProgramsThunk } from './asyncthunk';

const initialState: IInitialState = {
  loading: false,
  error: null,
  faculties: [],
  programs: [],
};

const FacultySlice = createSlice({
  name: 'faculty',
  initialState,
  reducers: reducers,
  extraReducers: (builder) => {
    builder

      .addCase(
        getFacultiesThunk.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.faculties = action.payload.map((item: any) => ({
            label: item.faculty,
            value: item.faculty,
            id: item.id,
          }));
        },
      )

      .addCase(getProgramsThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(
        getProgramsThunk.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.programs = action.payload.map((item: any) => ({
            label: item.learning_program.split(' [')[0],
            value: item.learning_program.split(' [')[0],
            id: item.id,
          }));
        },
      )
      .addCase(getProgramsThunk.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const {} = FacultySlice.actions;
export const selectFacultyLoading = (state: any) =>
  state.facultyReducer.loading;
export const selectFaculties = (state: any) => state.facultyReducer.faculties;
export const selectPrograms = (state: any) => state.facultyReducer.programs;

export default FacultySlice.reducer;
