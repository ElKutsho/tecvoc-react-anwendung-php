import { useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { FilterBar, type FilterState } from '../components/ui/FilterBar';
import { useWritingTest, getWord } from '../hooks/useWritingTest';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../i18n/useTranslation';
import type { AppLanguage } from '../types';
import config from '../config';

const LANG_LABELS: Record<AppLanguage, string> = { de: 'Deutsch', en: 'English', it: 'Italiano' };

export function SchreibkontrollePage() {
  const { language } = useAuth();
  const { t } = useTranslation();
  const test = useWritingTest();
  const [filterState, setFilterState] = useState<FilterState>({ orderMode: 'random' });
  const [selectedLangs, setSelectedLangs] = useState<Set<AppLanguage>>(() => {
    const others = (['de', 'en', 'it'] as AppLanguage[]).filter((l) => l !== language);
    return new Set([others[0]]);
  });
  const [inputs, setInputs] = useState<Partial<Record<AppLanguage, string>>>({});

  const otherLangs = (['de', 'en', 'it'] as AppLanguage[]).filter((l) => l !== language);

  const toggleLang = (lang: AppLanguage) => {
    setSelectedLangs((prev) => {
      const next = new Set(prev);
      if (next.has(lang)) {
        if (next.size > 1) next.delete(lang);
      } else {
        next.add(lang);
      }
      return next;
    });
  };

  const handleStart = () => {
    test.startTest({
      niveauId: filterState.niveauId,
      categoryId: filterState.categoryId,
      typeId: filterState.typeId,
      targetLangs: Array.from(selectedLangs),
      randomOrder: filterState.orderMode === 'random',
    });
    setInputs({});
  };

  const handleCheck = () => {
    test.checkAnswer(inputs);
  };

  const handleNext = () => {
    test.nextWord();
    setInputs({});
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (test.checked) {
        handleNext();
      } else {
        handleCheck();
      }
    }
  };

  // Setup screen
  if (!test.isActive && !test.isComplete) {
    return (
      <AppShell>
        <div className="max-w-2xl mx-auto space-y-4 sm:space-y-6">
          <h1 className="text-xl sm:text-2xl font-bold text-white">{t('writingTest')}</h1>

          <div className="bg-dark-800 rounded-2xl shadow-sm border border-dark-600 p-4 sm:p-6 space-y-4 sm:space-y-6">
            <div>
              <h3 className="text-sm font-medium text-dark-200 mb-3">{t('targetLanguages')}</h3>
              <div className="flex gap-2">
                {otherLangs.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => toggleLang(lang)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      selectedLangs.has(lang)
                        ? 'bg-accent-500 text-white'
                        : 'bg-dark-700 text-dark-200 hover:bg-dark-600'
                    }`}
                  >
                    {LANG_LABELS[lang]}
                  </button>
                ))}
              </div>
            </div>

            <FilterBar onChange={setFilterState} showOrderMode />

            {test.noVocabs && (
              <p className="text-sm text-amber-400 bg-amber-900/20 px-4 py-3 rounded-xl border border-amber-800">
                {t('noData')}
              </p>
            )}

            <button
              onClick={handleStart}
              disabled={test.loading || selectedLangs.size === 0}
              className="w-full py-3 bg-accent-500 text-white rounded-xl font-medium hover:bg-accent-600 transition-colors disabled:opacity-50"
            >
              {test.loading ? t('loading') : t('startWritingTest')}
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  // Results screen
  if (test.isComplete) {
    const result = test.getResult();
    const pct = result.totalChecks > 0
      ? Math.round((result.correctChecks / result.totalChecks) * 100)
      : 0;

    return (
      <AppShell>
        <div className="max-w-md mx-auto text-center space-y-4 sm:space-y-6 py-6 sm:py-12">
          <div className="w-24 h-24 mx-auto bg-accent-500/20 rounded-full flex items-center justify-center">
            <span className="text-4xl">{pct >= 70 ? '🎉' : pct >= 40 ? '💪' : '📚'}</span>
          </div>
          <h1 className="text-3xl font-bold text-white">{t('writingTestComplete')}</h1>
          <div className="bg-dark-800 rounded-2xl shadow-sm border border-dark-600 p-6">
            <p className="text-5xl font-bold text-accent-500 mb-2">{pct}%</p>
            <p className="text-dark-300">
              {result.correctChecks} {t('correct')} / {result.wrongChecks} {t('wrong')}
            </p>
            <div className="mt-4 w-full bg-dark-700 rounded-full h-3">
              <div
                className="bg-accent-500 h-3 rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
          <button
            onClick={test.reset}
            className="px-6 py-3 bg-accent-500 text-white rounded-xl font-medium hover:bg-accent-600 transition-colors"
          >
            {t('tryAgain')}
          </button>
        </div>
      </AppShell>
    );
  }

  // Active test
  const vocab = test.currentVocab!;
  const progress = test.total > 0 ? ((test.currentIndex) / test.total) * 100 : 0;

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto space-y-4 sm:space-y-6" onKeyDown={handleKeyDown}>
        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-dark-300">
              {t('word')} {test.currentIndex + 1} {t('of')} {test.total}
            </span>
          </div>
          <div className="w-full bg-dark-700 rounded-full h-2">
            <div
              className="bg-accent-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Word card */}
        <div className="bg-dark-800 rounded-2xl shadow-sm border border-dark-600 p-4 sm:p-8 text-center space-y-4">
          {vocab.vocab_img_path && (
            <img
              src={`${config.imageBaseUrl}/${vocab.vocab_img_path}`}
              alt=""
              className="w-24 h-24 rounded-xl object-cover mx-auto"
            />
          )}
          <h2 className="text-3xl font-bold text-white">
            {getWord(vocab, language)}
          </h2>
          <p className="text-sm text-dark-400">{t('typeTranslation')}</p>
        </div>

        {/* Input fields */}
        <div className="space-y-4">
          {test.targetLangs.map((lang) => {
            const result = test.currentResults.find((r) => r.lang === lang);
            return (
              <div key={lang} className="space-y-1">
                <label className="text-sm font-medium text-dark-200">
                  {LANG_LABELS[lang]}
                </label>
                <input
                  type="text"
                  value={inputs[lang] ?? ''}
                  onChange={(e) => setInputs((prev) => ({ ...prev, [lang]: e.target.value }))}
                  disabled={test.checked}
                  autoFocus={lang === test.targetLangs[0]}
                  className={`w-full px-4 py-3 rounded-xl text-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-accent-500 ${
                    test.checked
                      ? result?.correct
                        ? 'bg-green-900/30 border-2 border-green-500 text-green-400'
                        : 'bg-red-900/30 border-2 border-red-500 text-red-400'
                      : 'bg-dark-900 border border-dark-600 text-white'
                  }`}
                  placeholder={`${t('typeTranslation')}...`}
                />
                {test.checked && result && !result.correct && (
                  <p className="text-sm text-green-400">
                    {t('correctAnswer')}: <span className="font-semibold">{result.expected}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Action button */}
        <div className="flex justify-center">
          {!test.checked ? (
            <button
              onClick={handleCheck}
              className="w-full sm:w-auto px-8 py-3 bg-accent-500 text-white rounded-xl font-medium hover:bg-accent-600 transition-colors"
            >
              {t('check')}
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="w-full sm:w-auto px-8 py-3 bg-accent-500 text-white rounded-xl font-medium hover:bg-accent-600 transition-colors"
            >
              {test.currentIndex < test.total - 1 ? t('nextWord') : t('showResults')}
            </button>
          )}
        </div>
      </div>
    </AppShell>
  );
}
