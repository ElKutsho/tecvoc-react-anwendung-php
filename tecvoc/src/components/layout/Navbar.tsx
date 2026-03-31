import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from '../../i18n/useTranslation';
import type { AppLanguage } from '../../types';

const FLAGS: Record<string, string> = { de: '🇩🇪', en: '🇬🇧', it: '🇮🇹' };
const LANG_LABELS: Record<string, string> = { de: 'Deutsch', en: 'English', it: 'Italiano' };
const ROLE_COLORS: Record<string, { bg: string; text: string; initial: string }> = {
  admin: { bg: 'bg-red-900', text: 'text-red-200', initial: 'A' },
  teacher: { bg: 'bg-blue-900', text: 'text-blue-200', initial: 'T' },
  student: { bg: 'bg-green-900', text: 'text-green-200', initial: 'S' },
  guest: { bg: 'bg-gray-700', text: 'text-gray-200', initial: 'G' },
};

export function Navbar() {
  const { user, role, language, setLanguage, logout } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [langOpen, setLangOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Close mobile menu when viewport crosses md breakpoint
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const handler = () => { if (mq.matches) setMenuOpen(false); };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return (
    <>
      <nav className="bg-dark-900 border-b border-dark-700 px-3 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-40 h-14 sm:h-16">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/landing')}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <img src='/tecvoc.png' style={{ height: "28px" }} />
          </button>
        </div>

        {/* Desktop menu */}
        <div className="hidden md:flex items-center gap-5">
          {/* Language dropdown */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-dark-800 transition-colors text-sm"
            >
              <span className="text-base">{FLAGS[language]}</span>
              <span className="text-dark-200 font-medium">{LANG_LABELS[language]}</span>
              <svg className={`w-4 h-4 text-dark-400 transition-transform ${langOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {langOpen && (
              <div className="absolute right-0 top-full mt-1 bg-dark-800 border border-dark-600 rounded-xl shadow-lg overflow-hidden min-w-[160px] z-50">
                {(['de', 'en', 'it'] as AppLanguage[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => { setLanguage(lang); setLangOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                      language === lang
                        ? 'bg-accent-500/10 text-accent-500'
                        : 'text-dark-200 hover:bg-dark-700'
                    }`}
                  >
                    <span className="text-base">{FLAGS[lang]}</span>
                    <span className="font-medium">{LANG_LABELS[lang]}</span>
                    {language === lang && (
                      <svg className="w-4 h-4 ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {user ? (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-semibold text-dark-50 leading-tight">
                  {user.user_surname} {user.user_lastname}
                </p>
              </div>
              <div className="relative w-10 h-10">
                <div className="w-10 h-10 rounded-full bg-accent-500/20 flex items-center justify-center">
                  <span className="text-accent-500 font-bold text-sm">
                    {user.user_surname?.[0] ?? ''}{user.user_lastname?.[0] ?? ''}
                  </span>
                </div>
                {role && (
                  <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${ROLE_COLORS[role]?.bg ?? 'bg-gray-600'} ${ROLE_COLORS[role]?.text ?? 'text-gray-200'} border-2 border-dark-900`}>
                    {ROLE_COLORS[role]?.initial}
                  </div>
                )}
              </div>
            </div>
          ) : role === 'guest' && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                <span className="text-gray-300 font-bold text-xs">G</span>
              </div>
              <span className="text-sm text-dark-300">Gast</span>
            </div>
          )}

          <button
            onClick={() => { logout(); navigate('/'); }}
            className="px-4 py-2 text-sm font-medium text-dark-300 hover:text-accent-500 hover:bg-dark-800 rounded-lg transition-colors"
          >
            {role === 'guest' ? t('login') : t('logout')}
          </button>
        </div>

        {/* Mobile hamburger button */}
        <button
          className="md:hidden p-2 rounded-lg text-dark-300 hover:text-dark-100 hover:bg-dark-800 transition-colors"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile menu panel */}
      {menuOpen && (
        <div className="fixed inset-x-0 top-14 bg-dark-900 border-b border-dark-700 z-30 p-4 space-y-4 md:hidden">
          {/* Language selection */}
          <div className="space-y-1">
            {(['de', 'en', 'it'] as AppLanguage[]).map((lang) => (
              <button
                key={lang}
                onClick={() => { setLanguage(lang); setMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                  language === lang
                    ? 'bg-accent-500/10 text-accent-500'
                    : 'text-dark-200 hover:bg-dark-800'
                }`}
              >
                <span className="text-base">{FLAGS[lang]}</span>
                <span className="font-medium">{LANG_LABELS[lang]}</span>
                {language === lang && (
                  <svg className="w-4 h-4 ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            ))}
          </div>

          {/* User info */}
          {user ? (
            <div className="flex items-center gap-3 px-4 py-2 border-t border-dark-700 pt-4">
              <div className="relative w-10 h-10">
                <div className="w-10 h-10 rounded-full bg-accent-500/20 flex items-center justify-center">
                  <span className="text-accent-500 font-bold text-sm">
                    {user.user_surname?.[0] ?? ''}{user.user_lastname?.[0] ?? ''}
                  </span>
                </div>
                {role && (
                  <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${ROLE_COLORS[role]?.bg ?? 'bg-gray-600'} ${ROLE_COLORS[role]?.text ?? 'text-gray-200'} border-2 border-dark-900`}>
                    {ROLE_COLORS[role]?.initial}
                  </div>
                )}
              </div>
              <p className="text-sm font-semibold text-dark-50">
                {user.user_surname} {user.user_lastname}
              </p>
            </div>
          ) : role === 'guest' && (
            <div className="flex items-center gap-3 px-4 py-2 border-t border-dark-700 pt-4">
              <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                <span className="text-gray-300 font-bold text-xs">G</span>
              </div>
              <p className="text-sm font-semibold text-dark-300">Gast</p>
            </div>
          )}

          {/* Logout / Login */}
          <button
            onClick={() => { logout(); navigate('/'); setMenuOpen(false); }}
            className="w-full px-4 py-3 text-sm font-medium text-dark-300 hover:text-accent-500 hover:bg-dark-800 rounded-lg transition-colors text-left border-t border-dark-700 pt-4"
          >
            {role === 'guest' ? t('login') : t('logout')}
          </button>
        </div>
      )}
    </>
  );
}
