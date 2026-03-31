import { useState, useCallback } from 'react';
import { getVocab, type VocabFilter } from '../api/vocabApi';
import type { Vocab } from '../types';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function useVocab() {
  const [vocabs, setVocabs] = useState<Vocab[]>([]);
  const [displayVocabs, setDisplayVocabs] = useState<Vocab[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isRandom, setIsRandom] = useState(false);

  const fetchVocab = useCallback(async (filter?: VocabFilter) => {
    setLoading(true);
    try {
      const data = await getVocab(filter);
      setVocabs(data);
      setDisplayVocabs(isRandom ? shuffle(data) : data);
      setCurrentIndex(0);
    } catch {
      setVocabs([]);
      setDisplayVocabs([]);
    } finally {
      setLoading(false);
    }
  }, [isRandom]);

  const toggleRandom = useCallback(() => {
    setIsRandom((prev) => {
      const next = !prev;
      setDisplayVocabs(next ? shuffle(vocabs) : [...vocabs]);
      setCurrentIndex(0);
      return next;
    });
  }, [vocabs]);

  const next = () => setCurrentIndex((i) => Math.min(i + 1, displayVocabs.length - 1));
  const prev = () => setCurrentIndex((i) => Math.max(i - 1, 0));
  const goTo = (i: number) => setCurrentIndex(i);

  return {
    vocabs: displayVocabs,
    currentVocab: displayVocabs[currentIndex] ?? null,
    currentIndex,
    total: displayVocabs.length,
    loading,
    isRandom,
    fetchVocab,
    toggleRandom,
    next,
    prev,
    goTo,
  };
}
