import { IUser } from '@/redux/slices/ProfileSlice/types';
import { IPost } from '@/redux/slices/postsSlice/types';

export interface IInitialState {
  loading: boolean;
  error: string | null;
  visibleTechModal: boolean;
  blacklist: IUser[] | [];
  userConfidentiality: IUserConfidentiality | {};
  savedPosts:IPost[];
  savedReposts:IPost[];
  savedQuestions:IPost[];
  savedConfs:IPost[];
  pagination:any
}
export interface IUserConfidentiality {
  main_info_vsb: string;
  date_of_birth_vsb: string;
  friends_vsb: string;
  questions_vsb: string;
  posts_vsb: string;
}
