export interface SendNotificationRequest {
  token: string;
  title: string;
  body: string;
}

export interface SendNotificationResponse {
  success: boolean;
  messageId: string;
}
