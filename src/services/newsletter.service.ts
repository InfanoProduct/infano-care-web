import { apiClient } from '@/lib/api-client';

export interface NewsletterSubscriber {
  id: string;
  name: string | null;
  email: string;
  role: string | null;
  createdAt: string;
}

export const newsletterService = {
  getSubscribers(): Promise<NewsletterSubscriber[]> {
    return apiClient.get<NewsletterSubscriber[]>('/admin/newsletter/subscribers');
  },

  deleteSubscriber(id: string): Promise<void> {
    return apiClient.delete<void>(`/admin/newsletter/subscribers/${id}`);
  },
};
