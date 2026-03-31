import { useState, useCallback } from 'react';
import { getVocab } from '../api/vocabApi';
import type { Vocab, AppLanguage } from '../types';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function getWord(v: Vocab, lang: AppLanguage) {
  return lang === 'de' ? v.vocab_de : lang === 'en' ? v.vocab_en : v.vocab_it;
}

interface WritingTestConfig {
  niveauId?: number;
  categoryId?: number;
  typeId?: number;
  targetLangs: AppLanguage[];
  randomOrder: boolean;
}

export interface WordAnswer {
  vocab_id: number;
  results: { lang: AppLanguage; expected: string; given: string; correct: boolean }[];
}

export function useWritingTest() {
  const [vocabs, setVocabs] = useState<Vocab[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [targetLangs, setTargetLangs] = useState<AppLanguage[]>([]);
  const [answers, setAnswers] = useState<WordAnswer[]>([]);
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [noVocabs, setNoVocabs] = useState(false);
  const [checked, setChecked] = useState(false);
  const [currentResults, setCurrentResults] = useState<
    { lang: AppLanguage; expected: string; given: string; correct: boolean }[]
  >([]);

  const startTest = useCallback(async (config: WritingTestConfig) => {
    setLoading(true);
    setNoVocabs(false);
    try {
      const data = await getVocab({
        niveauId: config.niveauId,
        categoryId: config.categoryId,
        typeId: config.typeId,
      });
      const list = config.randomOrder ? shuffle(data) : data;
      setVocabs(list);
      setTargetLangs(config.targetLangs);
      setCurrentIndex(0);
      setAnswers([]);
      setChecked(false);
      setCurrentResults([]);
      if (list.length > 0) {
        setIsActive(true);
      } else {
        setNoVocabs(true);
      }
    } catch {
      setVocabs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const checkAnswer = (inputs: Partial<Record<AppLanguage, string>>) => {
    const vocab = vocabs[currentIndex];
    if (!vocab) return;

    const results = targetLangs.map((lang) => {
      const expected = getWord(vocab, lang);
      const given = (inputs[lang] ?? '').trim();
      return {
        lang,
        expected,
        given,
        correct: given.toLowerCase() === expected.toLowerCase(),
      };
    });

    setCurrentResults(results);
    setChecked(true);
  };

  const nextWord = () => {
    const vocab = vocabs[currentIndex];
    if (!vocab) return;

    setAnswers((prev) => [...prev, { vocab_id: vocab.vocab_id, results: currentResults }]);
    setChecked(false);
    setCurrentResults([]);

    if (currentIndex < vocabs.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setIsActive(false);
    }
  };

  const getResult = () => {
    const totalChecks = answers.reduce((sum, a) => sum + a.results.length, 0);
    const correctChecks = answers.reduce(
      (sum, a) => sum + a.results.filter((r) => r.correct).length,
      0
    );
    return {
      totalWords: vocabs.length,
      totalChecks,
      correctChecks,
      wrongChecks: totalChecks - correctChecks,
      answers,
    };
  };

  const reset = () => {
    setVocabs([]);
    setCurrentIndex(0);
    setTargetLangs([]);
    setAnswers([]);
    setIsActive(false);
    setNoVocabs(false);
    setChecked(false);
    setCurrentResults([]);
  };

  return {
    currentVocab: vocabs[currentIndex] ?? null,
    currentIndex,
    total: vocabs.length,
    targetLangs,
    isActive,
    isComplete: !isActive && answers.length > 0,
    loading,
    noVocabs,
    checked,
    currentResults,
    startTest,
    checkAnswer,
    nextWord,
    getResult,
    reset,
  };
}
