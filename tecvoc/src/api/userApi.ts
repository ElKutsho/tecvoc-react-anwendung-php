import axiosClient from './axiosClient';
import type { User } from '../types';

export interface CreateUserData {
  user_surname: string;
  user_lastname: string;
  user_login: string;
  user_password: string;
  user_role_id: number;
  user_class: number | null;
  user_cat_id: number | null;
}

export async function getUsers(): Promise<User[]> {
  const res = await axiosClient.get<User[]>('/users');
  return res.data;
}

export async function createUser(data: CreateUserData): Promise<User> {
  const res = await axiosClient.post<User>('/users', data);
  return res.data;
}

export async function updateUser(id: number, data: Partial<CreateUserData>): Promise<User> {
  const res = await axiosClient.put<User>(`/users/${id}`, data);
  return res.data;
}

export async function deleteUser(id: number): Promise<void> {
  await axiosClient.delete(`/users/${id}`);
}

export async function deleteMultipleUsers(ids: number[]): Promise<void> {
  await axiosClient.post('/users/delete-multiple', { ids });
}
