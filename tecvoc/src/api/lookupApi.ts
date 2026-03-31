import axiosClient from './axiosClient';
import type { Category, VocabType, Niveau, Role, AppLanguage } from '../types';

export async function getCategories(lang?: AppLanguage): Promise<Category[]> {
  const res = await axiosClient.get<Category[]>('/lookups/categories', { params: lang ? { lang } : undefined });
  return res.data;
}

export async function getVocabTypes(lang?: AppLanguage): Promise<VocabType[]> {
  const res = await axiosClient.get<VocabType[]>('/lookups/types', { params: lang ? { lang } : undefined });
  return res.data;
}

export async function getNiveaus(): Promise<Niveau[]> {
  const res = await axiosClient.get<Niveau[]>('/lookups/niveaus');
  return res.data;
}

export async function getRoles(): Promise<Role[]> {
  const res = await axiosClient.get<Role[]>('/lookups/roles');
  return res.data;
}

export async function getUserCategories(lang?: AppLanguage): Promise<Category[]> {
  const res = await axiosClient.get<Category[]>('/lookups/user-categories', { params: lang ? { lang } : undefined });
  return res.data;
}
