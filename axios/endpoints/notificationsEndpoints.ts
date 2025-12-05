export let NOTIFICATIONS_ENDPOINTS : {
  deleteNotificationsApi:(id:number) => string,
  getMyNotificationsApi:string,
  makeReadApi:(id:number) => string,
  setTokenApi:string,
};
NOTIFICATIONS_ENDPOINTS = {
  deleteNotificationsApi:(id:number) => `/notifications/delete_notifications/${id}/`,
  getMyNotificationsApi:`/notifications/get_my_notifications/`,
  makeReadApi:(id:number) => `/notifications/make_read/${id}/`,
  setTokenApi:`/notifications/set_token/`,
};
