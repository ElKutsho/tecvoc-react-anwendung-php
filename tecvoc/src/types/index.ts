export interface User {
  user_id: number;
  user_role_id: number;
  user_cat_id?: number | null;
  user_surname: string;
  user_lastname: string;
  user_login: string;
  user_force_password_change: boolean;
  user_timestamp: string;
  user_lastlogin: string | null;
  user_class: number | null;
  role?: Role;
  user_category?: Category;
}

export interface Role {
  role_id: number;
  role_name: string;
}

export interface Vocab {
  vocab_id: number;
  vocab_type_id: number;
  vocab_categorie_id: number;
  vocab_niveau_id: number;
  vocab_img_path: string | null;
  vocab_de: string;
  vocab_it: string;
  vocab_en: string;
  vocab_desc_de: string;
  vocab_desc_it: string;
  vocab_desc_en: string;
  type?: VocabType;
  category?: Category;
  niveau?: Niveau;
}

export interface Category {
  cat_id: number;
  cat_name: string | null;
  cat_name_de?: string | null;
  cat_name_en?: string | null;
  cat_name_it?: string | null;
}

export interface VocabType {
  vocab_type_id: number;
  vocab_type_name: string | null;
}

export interface Niveau {
  niv_id: number;
  niv_niveau: string | null;
}

export interface Language {
  lan_id: number;
  lan_desc: string;
}

export type AppLanguage = 'de' | 'en' | 'it';
export type UserRole = 'admin' | 'teacher' | 'student' | 'guest';

export interface AuthState {
  user: User | null;
  token: string | null;
  role: UserRole | null;
  language: AppLanguage;
}

export interface LoginResponse {
  token: string;
  user: User;
  role: string;
}

export interface QuizResult {
  total: number;
  correct: number;
  wrong: number;
  answers: { vocab_id: number; correct: boolean }[];
}
