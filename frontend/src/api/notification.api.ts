import { apiClient } from "./apiClient";
import type { NotificationData } from "../types";
export const markNotificationAsRead = async (
  notificationId: string,
): Promise<void> => {
  await apiClient(`/notifications/${notificationId}`, { method: "PUT" });
};

export const getNotifications = async (): Promise<NotificationData[]> => {
  const response = await apiClient<{
    data: NotificationData[];
  }>("/notification");
  return response.data;
};

export const readNotification = async (
  notificationId: string,
): Promise<NotificationData> => {
  const response = await apiClient<NotificationData>(
    `/notification/${notificationId}`,
    { method: "PUT" },
  );
  return response;
};

export const readAllNotifications = async (): Promise<void> => {
  await apiClient("/notification/read-all", { method: "PUT" });
};
