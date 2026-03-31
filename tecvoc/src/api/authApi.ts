import axiosClient from './axiosClient';
import type { LoginResponse } from '../types';

export async function login(username: string, password: string): Promise<LoginResponse> {
  const res = await axiosClient.post<LoginResponse>('/auth/login', {
    login: username,
    password,
  });
  return res.data;
}

export async function changePassword(oldPassword: string, newPassword: string): Promise<void> {
  await axiosClient.post('/auth/change-password', { oldPassword, newPassword });
}
