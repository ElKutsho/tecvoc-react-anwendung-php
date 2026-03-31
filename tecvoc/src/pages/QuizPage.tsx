import { useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Flashcard } from '../components/ui/Flashcard';
import { FilterBar, type FilterState } from '../components/ui/FilterBar';
import { useQuiz } from '../hooks/useQuiz';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../i18n/useTranslation';
import type { AppLanguage, Vocab } from '../types';
import config from '../config';

const LANG_LABELS: Record<AppLanguage, string> = { de: 'Deutsch', en: 'English', it: 'Italiano' };

function getWord(v: Vocab, lang: AppLanguage) {
  return lang === 'de' ? v.vocab_de : lang === 'en' ? v.vocab_en : v.vocab_it;
}

function getDesc(v: Vocab, lang: AppLanguage) {
  return lang === 'de' ? v.vocab_desc_de : lang === 'en' ? v.vocab_desc_en : v.vocab_desc_it;
}

export function QuizPage() {
  const { language } = useAuth();
  const { t } = useTranslation();
  const quiz = useQuiz();
  const [filterState, setFilterState] = useState<FilterState>({ orderMode: 'random' });
  const [answerLang, setAnswerLang] = useState<AppLanguage>(
    language === 'de' ? 'en' : 'de'
  );

  const otherLangs = (['de', 'en', 'it'] as AppLanguage[]).filter((l) => l !== language);

  const handleStart = () => {
    quiz.startQuiz({
      niveauId: filterState.niveauId,
      categoryId: filterState.categoryId,
      typeId: filterState.typeId,
      answerLanguage: answerLang,
      randomOrder: filterState.orderMode === 'random',
    });
  };

  // Setup screen
  if (!quiz.isActive && !quiz.isComplete) {
    return (
      <AppShell>
        <div className="max-w-2xl mx-auto space-y-4 sm:space-y-6">
          <h1 className="text-xl sm:text-2xl font-bold text-white">{t('quizMode')}</h1>

          <div className="bg-dark-800 rounded-2xl shadow-sm border border-dark-600 p-4 sm:p-6 space-y-4 sm:space-y-6">
            <div>
              <h3 className="text-sm font-medium text-dark-200 mb-3">{t('answerLanguage')}</h3>
              <div className="flex gap-2">
                {otherLangs.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setAnswerLang(lang)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      answerLang === lang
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

            {quiz.noVocabs && (
              <p className="text-sm text-amber-400 bg-amber-900/20 px-4 py-3 rounded-xl border border-amber-800">
                {t('noData')}
              </p>
            )}

            <button
              onClick={handleStart}
              disabled={quiz.loading}
              className="w-full py-3 bg-accent-500 text-white rounded-xl font-medium hover:bg-accent-600 transition-colors disabled:opacity-50"
            >
              {quiz.loading ? t('loading') : t('startQuiz')}
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  // Results screen
  if (quiz.isComplete) {
    const result = quiz.getResult();
    const pct = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0;

    return (
      <AppShell>
        <div className="max-w-md mx-auto text-center space-y-4 sm:space-y-6 py-6 sm:py-12">
          <div className="w-24 h-24 mx-auto bg-accent-500/20 rounded-full flex items-center justify-center">
            <span className="text-4xl">{pct >= 70 ? '🎉' : pct >= 40 ? '💪' : '📚'}</span>
          </div>
          <h1 className="text-3xl font-bold text-white">{t('quizComplete')}</h1>
          <div className="bg-dark-800 rounded-2xl shadow-sm border border-dark-600 p-6">
            <p className="text-5xl font-bold text-accent-500 mb-2">{pct}%</p>
            <p className="text-dark-300">
              {result.correct} {t('correct')} / {result.wrong} {t('wrong')}
            </p>
            <div className="mt-4 w-full bg-dark-700 rounded-full h-3">
              <div
                className="bg-accent-500 h-3 rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
          <button
            onClick={quiz.reset}
            className="px-6 py-3 bg-accent-500 text-white rounded-xl font-medium hover:bg-accent-600 transition-colors"
          >
            {t('tryAgain')}
          </button>
        </div>
      </AppShell>
    );
  }

  // Quiz active
  const vocab = quiz.currentVocab!;
  const progress = quiz.total > 0 ? ((quiz.answered) / quiz.total) * 100 : 0;

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto space-y-4 sm:space-y-6">
        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-dark-300">
              {t('word')} {quiz.currentIndex + 1} {t('of')} {quiz.total}
            </span>
            <span className="font-medium text-accent-500">
              {t('score')}: {quiz.score} / {quiz.answered}
            </span>
          </div>
          <div className="w-full bg-dark-700 rounded-full h-2">
            <div
              className="bg-accent-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Flashcard */}
        <Flashcard
          isFlipped={quiz.isFlipped}
          onFlip={quiz.flip}
          front={
            <div className="text-center space-y-4">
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
              <p className="text-sm text-dark-400">{t('flipCard')}</p>
            </div>
          }
          back={
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-bold text-accent-500">
                {getWord(vocab, quiz.answerLang)}
              </h2>
              <p className="text-dark-200 leading-relaxed">
                {getDesc(vocab, quiz.answerLang)}
              </p>
            </div>
          }
        />

        {/* Answer buttons */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
          <button
            onClick={quiz.markWrong}
            className="w-full sm:w-auto px-8 py-3 bg-danger-50 text-danger-500 rounded-xl font-medium hover:bg-red-900/50 transition-colors border border-red-900"
          >
            ✗ {t('wrong')}
          </button>
          <button
            onClick={quiz.markCorrect}
            className="w-full sm:w-auto px-8 py-3 bg-success-50 text-success-500 rounded-xl font-medium hover:bg-green-900/50 transition-colors border border-green-900"
          >
            ✓ {t('correct')}
          </button>
        </div>
      </div>
    </AppShell>
  );
}
