import axiosClient from './axiosClient';
import type { Vocab, AppLanguage } from '../types';

export interface VocabFilter {
  categoryId?: number;
  niveauId?: number;
  typeId?: number;
  lang?: AppLanguage;
}

export async function getVocab(filter?: VocabFilter): Promise<Vocab[]> {
  const params = new URLSearchParams();
  if (filter?.categoryId) params.append('categoryId', String(filter.categoryId));
  if (filter?.niveauId) params.append('niveauId', String(filter.niveauId));
  if (filter?.typeId) params.append('typeId', String(filter.typeId));
  if (filter?.lang) params.append('lang', filter.lang);
  const res = await axiosClient.get<Vocab[]>('/vocab', { params });
  return res.data;
}

export async function getVocabById(id: number): Promise<Vocab> {
  const res = await axiosClient.get<Vocab>(`/vocab/${id}`);
  return res.data;
}

export async function createVocab(data: FormData): Promise<Vocab> {
  const res = await axiosClient.post<Vocab>('/vocab', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function updateVocab(id: number, data: FormData): Promise<Vocab> {
  // PHP doesn't populate $_POST/$_FILES for PUT with multipart/form-data
  // So we send POST with _method=PUT override
  data.append('_method', 'PUT');
  const res = await axiosClient.post<Vocab>(`/vocab/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function deleteVocab(id: number): Promise<void> {
  await axiosClient.delete(`/vocab/${id}`);
}

export async function deleteMultipleVocabs(ids: number[]): Promise<void> {
  await axiosClient.post('/vocab/delete-multiple', { ids });
}
