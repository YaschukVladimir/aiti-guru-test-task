import { apiClient } from './client';
import type { LoginResponse } from '../types/auth';

type LoginPayload = {
  username: string;
  password: string;
};

export const loginUser = async (payload: LoginPayload): Promise<LoginResponse> => {
  const { data } = await apiClient.post<LoginResponse>('/auth/login', {
    ...payload,
    expiresInMins: 60,
  });

  return data;
};
