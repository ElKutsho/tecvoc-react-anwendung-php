import { useState, useCallback } from 'react';
import { getVocab } from '../api/vocabApi';
import type { Vocab, AppLanguage, QuizResult } from '../types';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface QuizConfig {
  niveauId?: number;
  categoryId?: number;
  typeId?: number;
  answerLanguage: AppLanguage;
  randomOrder: boolean;
}

export function useQuiz() {
  const [quizVocabs, setQuizVocabs] = useState<Vocab[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [answers, setAnswers] = useState<{ vocab_id: number; correct: boolean }[]>([]);
  const [answerLang, setAnswerLang] = useState<AppLanguage>('en');
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [noVocabs, setNoVocabs] = useState(false);

  const startQuiz = useCallback(async (config: QuizConfig) => {
    setLoading(true);
    setNoVocabs(false);
    try {
      const data = await getVocab({
        niveauId: config.niveauId,
        categoryId: config.categoryId,
        typeId: config.typeId,
        lang: config.answerLanguage,
      });
      const vocabs = config.randomOrder ? shuffle(data) : data;
      setQuizVocabs(vocabs);
      setAnswerLang(config.answerLanguage);
      setCurrentIndex(0);
      setIsFlipped(false);
      setAnswers([]);
      if (vocabs.length > 0) {
        setIsActive(true);
      } else {
        setNoVocabs(true);
      }
    } catch {
      setQuizVocabs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const flip = () => setIsFlipped((f) => !f);

  const markAnswer = (correct: boolean) => {
    const vocab = quizVocabs[currentIndex];
    if (!vocab) return;
    setAnswers((prev) => [...prev, { vocab_id: vocab.vocab_id, correct }]);
    setIsFlipped(false);
    if (currentIndex < quizVocabs.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setIsActive(false);
    }
  };

  const getResult = (): QuizResult => ({
    total: quizVocabs.length,
    correct: answers.filter((a) => a.correct).length,
    wrong: answers.filter((a) => !a.correct).length,
    answers,
  });

  const reset = () => {
    setQuizVocabs([]);
    setCurrentIndex(0);
    setIsFlipped(false);
    setAnswers([]);
    setIsActive(false);
    setNoVocabs(false);
  };

  return {
    currentVocab: quizVocabs[currentIndex] ?? null,
    currentIndex,
    total: quizVocabs.length,
    isFlipped,
    isActive,
    isComplete: !isActive && answers.length > 0,
    loading,
    noVocabs,
    answerLang,
    score: answers.filter((a) => a.correct).length,
    answered: answers.length,
    startQuiz,
    flip,
    markCorrect: () => markAnswer(true),
    markWrong: () => markAnswer(false),
    getResult,
    reset,
  };
}
