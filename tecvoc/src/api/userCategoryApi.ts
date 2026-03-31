import axiosClient from './axiosClient';
import type { Category, AppLanguage } from '../types';

export async function getUserCategoriesList(lang?: AppLanguage): Promise<Category[]> {
  const res = await axiosClient.get<Category[]>('/user-categories', { params: lang ? { lang } : undefined });
  return res.data;
}

export async function createUserCategory(nameDe: string, nameEn: string, nameIt: string): Promise<Category> {
  const res = await axiosClient.post<Category>('/user-categories', {
    cat_name_de: nameDe,
    cat_name_en: nameEn,
    cat_name_it: nameIt,
  });
  return res.data;
}

export async function updateUserCategory(id: number, nameDe: string, nameEn: string, nameIt: string): Promise<Category> {
  const res = await axiosClient.put<Category>(`/user-categories/${id}`, {
    cat_name_de: nameDe,
    cat_name_en: nameEn,
    cat_name_it: nameIt,
  });
  return res.data;
}

export async function deleteUserCategory(id: number): Promise<void> {
  await axiosClient.delete(`/user-categories/${id}`);
}
