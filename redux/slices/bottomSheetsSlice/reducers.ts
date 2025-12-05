import { PayloadAction } from '@reduxjs/toolkit';
import { IInitialState, ISheet } from './types';

export const reducers = {
  setReplayBottomSheet: (state: IInitialState, action: PayloadAction<ISheet>) => {
    state.replaySheet = action.payload;
  },
  setAnswerReplayBottomSheet: (state: IInitialState, action: PayloadAction<ISheet>) => {
    state.answerReplaySheet = action.payload;
  },
};
