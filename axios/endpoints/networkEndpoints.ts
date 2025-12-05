export let NETWORK_ENDPOINTS: {
  getReceivedRequestsApi: string;
  getSuggestedUsersApi:string;
  acceptRequestApi:(id:number)=>string;
  declineRequestApi:(id:number)=>string;
  sendRequestApi:(id:number)=>string;
  cancelRequestApi:(request_id:number)=>string;
  deleteFriendApi:(pair_id:number)=>string;
};
NETWORK_ENDPOINTS = {
  getReceivedRequestsApi: '/friends/get_requests/received/',
  getSuggestedUsersApi:"/search/suggest/user/",
  acceptRequestApi:(id:number)=>`/friends/accept_friend/${id}/`,
  declineRequestApi:(id:number)=>`/friends/decline_friend/${id}/`,
  sendRequestApi:(id:number)=>`/friends/send_request/${id}/`,
  cancelRequestApi:(request_id:number)=>`/friends/cancel_request/${request_id}/`,
  deleteFriendApi:(pair_id:number)=>`/friends/delete_friend/${pair_id}/`,
};
