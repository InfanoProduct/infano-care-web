import { useQuery } from '@tanstack/react-query';
import { UserApiService } from '../services/user-api';

export function useUsers(
  page: number = 1, 
  limit: number = 15, 
  role?: string,
  accountStatus?: string
) {
  return useQuery({
    queryKey: ['users', page, limit, role, accountStatus],
    queryFn: () => UserApiService.fetchUsers(page, limit, role, accountStatus),
  });
}
