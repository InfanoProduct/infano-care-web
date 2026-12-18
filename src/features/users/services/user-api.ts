import { apiClient } from "@/lib/api-client";

export interface User {
  id: string;
  phone: string;
  email?: string;
  role: string;
  accountStatus: string;
  isTestNumber?: boolean;
  onboardingStep?: number;
  createdAt: string;
  profile?: {
    displayName: string;
  };
  learners?: Array<{
    id: string;
    name: string;
    age?: string;
  }>;
}

export interface UserListResponse {
  users: User[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
  counts?: {
    active: number;
    inactive: number;
    pending: number;
  };
}

export const UserApiService = {
  async fetchUsers(
    page: number = 1, 
    limit: number = 15, 
    role?: string,
    accountStatus?: string
  ): Promise<UserListResponse> {
    return apiClient.get<UserListResponse>('/admin/users', {
      params: { page, limit, role, accountStatus }
    });
  },

  async updateUserRole(userId: string, role: string) {
    return apiClient.patch(`/admin/users/${userId}/role`, { role });
  },

  async fetchUserOverview(userId: string): Promise<any> {
    return apiClient.get<any>(`/admin/users/${userId}/overview`);
  },

  async updateUserStatus(userId: string, status: 'ACTIVE' | 'SUSPENDED') {
    return apiClient.patch(`/admin/users/${userId}/status`, { status });
  },

  async deleteUser(userId: string, soft: boolean = false) {
    return apiClient.delete(`/admin/users/${userId}${soft ? '?soft=true' : ''}`);
  },

  async resetUserData(userId: string): Promise<any> {
    return apiClient.post(`/admin/users/${userId}/reset-data`);
  },

  async createTestUser(payload: { phone: string; role?: string; overwriteIfExists?: boolean }): Promise<any> {
    return apiClient.post('/admin/users/test-user', payload);
  },

  async getNextTestPhone(): Promise<{ suggestedPhone: string; fullPhone: string }> {
    return apiClient.get('/admin/users/next-test-phone');
  }
};
