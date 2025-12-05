export interface IInitialState {
  loading: boolean;
  error: string | null;
  user: IUser | null;
  profileInfo: null | IProfileInfo; // For current user's complete profile data
  otherUserProfileInfo: null | IProfileInfo; // For other users' profile data
  myInfo: null | IProfileInfo; // For current user's basic info
  // State for other user profiles (AnotherUserProfile.tsx)
  profilePosts: any,
  profileReposts: any,
  profileQuestions: any,
  profileUnions: any,
  // State for current user's own profile (UserProfile.tsx)
  myProfilePosts: any,
  myProfileReposts: any,
  myProfileQuestions: any,
  myProfileUnions: any,
}
export interface IUser {
  id: number;
  badges: IBadges;
  username: string;
  first_name: string;
  last_name: string;
  avatar: string;
  region: IRegion;
  email: string;
  unread_notifs: boolean;
  has_friend_request: boolean;
  verification_status: string;
  current_version: string;
  strict_update: string;
}

export interface IBadges {
  university: number | null;
  faculty: number | null;
  badge: string;
}
export interface IRegion {
  id: number;
  university: string;
  faculty: string;
  learning_program: string;
  degree: number;
}
export interface IProfileInfo {
  id: number;
  last_login: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  avatar: IAvatar;
  bio_info: string;
  is_staff: boolean;
  date_joined: Date;
  education: {
    id: number;
    faculty_id: number;
    en: IEducation;
    ru: IEducation;
    hy: IEducation;
  };
  groups: [];
  badges: IBadges;
  our_friend_pair: null | number;
  friend_list: {
    count: number;
    first_three_friends: IUser[];
  };
}
export interface IAvatar {
  current: IUserImage;
  secondary: IUserImage[];
}

export interface IUserImage {
  url: string;
  photo_id: number;
}
export interface IEducation {
  university: string;
  faculty: string;
  learning_program: string;
  degree: number;
}
export interface IFriends { }
