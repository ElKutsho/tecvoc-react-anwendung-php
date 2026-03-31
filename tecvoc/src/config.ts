const config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
  imageBaseUrl: import.meta.env.VITE_IMAGE_BASE_URL || '/uploads/img',
  defaultLanguage: 'de' as const,
  tokenKey: 'tecvoc_token',
  userKey: 'tecvoc_user',
  languageKey: 'tecvoc_language',
};

export default config;
