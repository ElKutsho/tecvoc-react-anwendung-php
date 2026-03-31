import { useEffect, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { FilterBar, type FilterState } from '../components/ui/FilterBar';
import { DataTable, type Column } from '../components/ui/DataTable';
import { useVocab } from '../hooks/useVocab';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../i18n/useTranslation';
import type { Vocab, AppLanguage } from '../types';
import config from '../config';

const LANG_LABELS: Record<AppLanguage, string> = { de: 'Deutsch', en: 'English', it: 'Italiano' };

export function LernmodusPage() {
  const { language } = useAuth();
  const { t } = useTranslation();
  const { vocabs, total, loading, fetchVocab } = useVocab();
  const [visibleLangs, setVisibleLangs] = useState<Set<AppLanguage>>(new Set(['de', 'en', 'it']));

  useEffect(() => {
    fetchVocab({ lang: language });
  }, [fetchVocab, language]);

  const handleFilter = (filter: FilterState) => {
    fetchVocab({
      categoryId: filter.categoryId,
      typeId: filter.typeId,
      niveauId: filter.niveauId,
      lang: language,
    });
  };

  const toggleLang = (lang: AppLanguage) => {
    setVisibleLangs((prev) => {
      const next = new Set(prev);
      if (next.has(lang)) next.delete(lang);
      else next.add(lang);
      return next;
    });
  };

  const otherLangs = (['de', 'en', 'it'] as AppLanguage[]).filter((l) => l !== language);

  const getWord = (v: Vocab, lang: AppLanguage) => {
    if (lang === 'de') return v.vocab_de;
    if (lang === 'en') return v.vocab_en;
    return v.vocab_it;
  };

  const getDesc = (v: Vocab, lang: AppLanguage) => {
    if (lang === 'de') return v.vocab_desc_de;
    if (lang === 'en') return v.vocab_desc_en;
    return v.vocab_desc_it;
  };

  const columns: Column<Vocab & Record<string, unknown>>[] = [
    {
      key: 'main_word',
      header: LANG_LABELS[language],
      render: (v) => (
        <span className="font-semibold text-white">{getWord(v as Vocab, language)}</span>
      ),
      sortable: true,
    },
    ...otherLangs
      .filter((l) => visibleLangs.has(l))
      .map((lang) => ({
        key: `word_${lang}`,
        header: LANG_LABELS[lang],
        render: (v: Vocab & Record<string, unknown>) => getWord(v as Vocab, lang),
        sortable: true,
      })),
    {
      key: 'description',
      header: t('description'),
      render: (v) => (
        <span className="text-dark-300 text-xs line-clamp-2 max-w-xs">{getDesc(v as Vocab, language)}</span>
      ),
    },
    {
      key: 'type',
      header: t('type'),
      render: (v) => (
        <span className="px-2 py-0.5 bg-amber-900/30 text-amber-400 rounded-full text-xs font-medium">
          {v.type?.vocab_type_name}
        </span>
      ),
    },
    {
      key: 'category',
      header: t('category'),
      render: (v) => (
        <span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 rounded-full text-xs font-medium">
          {v.category?.cat_name}
        </span>
      ),
    },
    {
      key: 'niveau',
      header: t('niveau'),
      render: (v) => (
        <span className="px-2 py-0.5 bg-green-900/30 text-green-400 rounded-full text-xs font-medium">
          {v.niveau?.niv_niveau}
        </span>
      ),
    }
  ];

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <h1 className="text-xl sm:text-2xl font-bold text-white">{t('learningMode')}</h1>
          <div className="flex items-center gap-2 text-sm text-dark-300">
            {total} {t('word')}
          </div>
        </div>

        <FilterBar onChange={handleFilter} />

        {/* Language toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-dark-300">{t('showLanguage')}:</span>
          {otherLangs.map((lang) => (
            <button
              key={lang}
              onClick={() => toggleLang(lang)}
              className={`px-3 py-1 text-sm rounded-lg font-medium transition-colors ${
                visibleLangs.has(lang)
                  ? 'bg-accent-500/20 text-accent-500'
                  : 'bg-dark-700 text-dark-400 line-through'
              }`}
            >
              {LANG_LABELS[lang]}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
          </div>
        ) : (
          <DataTable
            columns={columns as Column<Record<string, unknown>>[]}
            data={vocabs as (Vocab & Record<string, unknown>)[]}
            keyField="vocab_id"
            selectable={false}
            renderAvatar={(v) => {
              const vocab = v as Vocab;
              return vocab.vocab_img_path ? (
                <img
                  src={`${config.imageBaseUrl}/${vocab.vocab_img_path}`}
                  alt=""
                  className="w-10 h-10 rounded-lg object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-dark-700 flex items-center justify-center">
                  <span className="text-dark-400 text-xs">IMG</span>
                </div>
              );
            }}
            emptyMessage={t('noData')}
            editLabel={t('edit')}
            deleteLabel={t('delete')}
            actionsLabel={t('actions')}
          />
        )}

      </div>
    </AppShell>
  );
}
