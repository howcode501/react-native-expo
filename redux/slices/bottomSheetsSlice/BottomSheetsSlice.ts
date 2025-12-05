import { createSlice } from '@reduxjs/toolkit';
import { reducers } from './reducers';
import { IInitialState } from './types';

const initialState: IInitialState = {
 
  replaySheet: {data: null, isOpen: false},
  answerReplaySheet: {data: null, isOpen: false},
};

const BottomSheetsSlice = createSlice({
  name: 'bottomSheets',
  initialState,
  reducers: reducers,
   
});

export const {setReplayBottomSheet, setAnswerReplayBottomSheet} = BottomSheetsSlice.actions;
export const selectBottomSheetsReplaySheet = (state: any) =>
  state.bottomSheetsReducer.replaySheet;
export const selectBottomSheetsAnswerReplaySheet = (state: any) =>
  state.bottomSheetsReducer.answerReplaySheet;
 

export default BottomSheetsSlice.reducer;
