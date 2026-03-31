import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import type { AppLanguage } from '../types';

const LANGUAGES: { code: AppLanguage; name: string; flag: string; subtitle: string }[] = [
  { code: 'de', name: 'Deutsch', flag: '🇩🇪', subtitle: 'Sprache wählen' },
  { code: 'en', name: 'English', flag: '🇬🇧', subtitle: 'Select language' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹', subtitle: 'Seleziona lingua' },
];

export function LanguageSelectPage() {
  const { setLanguage } = useAuth();
  const navigate = useNavigate();

  const handleSelect = (lang: AppLanguage) => {
    setLanguage(lang);
    navigate('/landing');
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-3 bg-dark-950">
      {LANGUAGES.map((lang) => (
        <button
          key={lang.code}
          onClick={() => handleSelect(lang.code)}
          className="flex flex-col items-center justify-center min-h-[33vh] md:min-h-0 bg-dark-900 text-dark-200 transition-all duration-500 hover:bg-accent-500 hover:text-white relative overflow-hidden group border-b md:border-b-0 md:border-r border-dark-800 last:border-b-0 md:last:border-r-0"
        >
          {/* Subtle background glow on hover */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-accent-500/20 blur-[100px]" />
          </div>

          {/* Content */}
          <div className="relative z-10">
            <span className="text-6xl md:text-8xl mb-4 md:mb-8 block group-hover:scale-110 transition-transform duration-300 drop-shadow-lg">
              {lang.flag}
            </span>
            <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-3">{lang.name}</h2>
            <p className="text-dark-400 group-hover:text-white/70 text-lg transition-colors duration-300">
              {lang.subtitle}
            </p>
          </div>

          {/* Bottom accent line */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-dark-800 group-hover:bg-accent-400 transition-colors duration-300" />
        </button>
      ))}
    </div>
  );
}
