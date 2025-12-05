export interface ILoginModel {
  email?: string;
  password: string;
  username?: string;
  notif_token?: string;
}
export interface ISignUpModel {
  email: string;
  lang?: string;
}
export interface ISecuritySignUp {
  username: string;
  password: string;
}
export interface IPersonalInformation {
  firstname?: string;
  lastname?: string;
  date_of_birth: string;
}
