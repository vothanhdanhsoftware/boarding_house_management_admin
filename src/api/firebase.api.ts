import { request } from "../utils/request";
import type {
  SendNotificationRequest,
  SendNotificationResponse,
} from "../types/firebase";

export const firebaseApi = {
  sendNotification: (
    data: SendNotificationRequest,
  ): Promise<SendNotificationResponse> =>
    request.post("/firebase/send-notification", data),
};
