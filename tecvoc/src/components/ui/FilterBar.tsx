import { useState, useEffect } from 'react';
import { getCategories, getVocabTypes, getNiveaus } from '../../api/lookupApi';
import { useTranslation } from '../../i18n/useTranslation';
import { useAuth } from '../../hooks/useAuth';
import type { Category, VocabType, Niveau } from '../../types';

export interface FilterState {
  categoryId?: number;
  typeId?: number;
  niveauId?: number;
  orderMode: 'sequential' | 'random';
}

interface Props {
  onChange: (filter: FilterState) => void;
  showOrderMode?: boolean;
}

export function FilterBar({ onChange, showOrderMode = true }: Props) {
  const { t } = useTranslation();
  const { language } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [types, setTypes] = useState<VocabType[]>([]);
  const [niveaus, setNiveaus] = useState<Niveau[]>([]);
  const [filter, setFilter] = useState<FilterState>({ orderMode: 'sequential' });

  useEffect(() => {
    Promise.all([getCategories(language), getVocabTypes(language), getNiveaus()]).then(([c, tp, n]) => {
      setCategories(c);
      setTypes(tp);
      setNiveaus(n);
    }).catch(() => {});
  }, [language]);

  const update = (patch: Partial<FilterState>) => {
    const next = { ...filter, ...patch };
    setFilter(next);
    onChange(next);
  };

  const selectClass = "w-full sm:w-auto px-3 py-2 bg-dark-900 border border-dark-600 rounded-lg text-sm text-dark-100 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500";

  return (
    <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 p-3 sm:p-4 bg-dark-800 rounded-xl shadow-sm border border-dark-600">
      <select
        className={selectClass}
        value={filter.categoryId ?? ''}
        onChange={(e) => update({ categoryId: e.target.value ? Number(e.target.value) : undefined })}
      >
        <option value="">{t('allCategories')}</option>
        {categories.map((c) => (
          <option key={c.cat_id} value={c.cat_id}>{c.cat_name}</option>
        ))}
      </select>

      <select
        className={selectClass}
        value={filter.typeId ?? ''}
        onChange={(e) => update({ typeId: e.target.value ? Number(e.target.value) : undefined })}
      >
        <option value="">{t('allTypes')}</option>
        {types.map((tp) => (
          <option key={tp.vocab_type_id} value={tp.vocab_type_id}>{tp.vocab_type_name}</option>
        ))}
      </select>

      <select
        className={selectClass}
        value={filter.niveauId ?? ''}
        onChange={(e) => update({ niveauId: e.target.value ? Number(e.target.value) : undefined })}
      >
        <option value="">{t('allNiveaus')}</option>
        {niveaus.map((n) => (
          <option key={n.niv_id} value={n.niv_id}>{n.niv_niveau}</option>
        ))}
      </select>

      {showOrderMode && (
        <div className="flex w-full sm:w-auto rounded-lg border border-dark-600 overflow-hidden">
          <button
            className={`px-3 py-2 text-sm font-medium transition-colors ${filter.orderMode === 'sequential' ? 'bg-accent-500 text-white' : 'bg-dark-700 text-dark-200 hover:bg-dark-600'}`}
            onClick={() => update({ orderMode: 'sequential' })}
          >
            {t('sequential')}
          </button>
          <button
            className={`px-3 py-2 text-sm font-medium transition-colors ${filter.orderMode === 'random' ? 'bg-accent-500 text-white' : 'bg-dark-700 text-dark-200 hover:bg-dark-600'}`}
            onClick={() => update({ orderMode: 'random' })}
          >
            {t('random')}
          </button>
        </div>
      )}
    </div>
  );
}
