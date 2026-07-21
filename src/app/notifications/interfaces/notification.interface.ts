export interface AppNotificationDto {
  id: number;
  recipientAuthId: number;
  type: string;
  title: string;
  body: string;
  read: boolean;
  relatedType?: string | null;
  relatedId?: number | null;
  createdAt: Date;
}

export interface GetNotificationsResponse {
  totalPage: number;
  page: number;
  total: number;
  unreadCount: number;
  data: AppNotificationDto[];
}
