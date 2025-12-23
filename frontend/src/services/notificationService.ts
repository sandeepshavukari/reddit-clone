import api from './api';

export const notificationService = {
  async getUnreadCount(): Promise<number> {
    const response = await api.get<number>('/notifications/unread-count');
    return response.data;
  },
};
