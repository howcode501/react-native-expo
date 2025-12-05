import {IUser} from "@/redux/slices/ProfileSlice/types";

export interface IInitialState {
  loading: boolean;
  error: string | null;
  notifications: INotifications[];
  next:string | null;
  count: number;
}


export interface INotifications {
  id: number;
  to_user_id: number;
  from_user_id: number;
  from_user:IUser,
  content: string;
  created_date: Date;
  ntf_type: string;
  read: boolean;
  delivery_status: string;
  title: string;
  body: string;
}
