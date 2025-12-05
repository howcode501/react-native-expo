import { IUser } from '@/redux/slices/ProfileSlice/types';

export interface IInitialState {
  loading: boolean;
  error: string | null;
  receivedRequests: IUser[];
  suggestedUsers: IUser[];
}
