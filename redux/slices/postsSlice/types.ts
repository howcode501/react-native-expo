import {IUser} from "@/redux/slices/ProfileSlice/types";

export interface IInitialState {
  loading: boolean;
  error: string | null;
  postById: IPost;
  confById:IPost;
  repostById: IPost;
  questionById: IPost;
}


export interface IPost {

}
