import { useEffect, useState, useRef } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { ImageCropper } from '../components/ui/ImageCropper';
import type { ImageCropperRef } from '../components/ui/ImageCropper';
import { useTranslation } from '../i18n/useTranslation';
import { useAuth } from '../hooks/useAuth';
import { getVocab, createVocab, updateVocab, deleteVocab, deleteMultipleVocabs } from '../api/vocabApi';
import { getCategories, getVocabTypes, getNiveaus } from '../api/lookupApi';
import type { Vocab, Category, VocabType, Niveau } from '../types';
import config from '../config';

interface FormData {
  vocab_de: string;
  vocab_en: string;
  vocab_it: string;
  vocab_desc_de: string;
  vocab_desc_en: string;
  vocab_desc_it: string;
  vocab_type_id: string;
  vocab_categorie_id: string;
  vocab_niveau_id: string;
}

const emptyForm: FormData = {
  vocab_de: '', vocab_en: '', vocab_it: '',
  vocab_desc_de: '', vocab_desc_en: '', vocab_desc_it: '',
  vocab_type_id: '', vocab_categorie_id: '', vocab_niveau_id: '',
};

export function WordManagementPage() {
  const { t } = useTranslation();
  const { role, language } = useAuth();
  const canEditDelete = role === 'teacher' || role === 'admin';
  const [vocabs, setVocabs] = useState<Vocab[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [types, setTypes] = useState<VocabType[]>([]);
  const [niveaus, setNiveaus] = useState<Niveau[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [bulkDeleteModalOpen, setBulkDeleteModalOpen] = useState(false);
  const [editingVocab, setEditingVocab] = useState<Vocab | null>(null);
  const [deletingVocab, setDeletingVocab] = useState<Vocab | null>(null);
  const [selectedIds, setSelectedIds] = useState<unknown[]>([]);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const cropperRef = useRef<ImageCropperRef>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [v, c, tp, n] = await Promise.all([getVocab({ lang: language }), getCategories(language), getVocabTypes(language), getNiveaus()]);
      setVocabs(v);
      setCategories(c);
      setTypes(tp);
      setNiveaus(n);
    } catch { /* */ }
    setLoading(false);
  };

  useEffect(() => { load(); }, [language]);

  const openCreate = () => {
    setEditingVocab(null);
    setForm(emptyForm);
    setImageBlob(null);
    setShowCropper(false);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (v: Vocab) => {
    setEditingVocab(v);
    setForm({
      vocab_de: v.vocab_de,
      vocab_en: v.vocab_en,
      vocab_it: v.vocab_it,
      vocab_desc_de: v.vocab_desc_de,
      vocab_desc_en: v.vocab_desc_en,
      vocab_desc_it: v.vocab_desc_it,
      vocab_type_id: String(v.vocab_type_id),
      vocab_categorie_id: String(v.vocab_categorie_id),
      vocab_niveau_id: String(v.vocab_niveau_id),
    });
    setImageBlob(null);
    setShowCropper(false);
    setError('');
    setModalOpen(true);
  };

  const handleSave = async () => {
    const vals = Object.values(form);
    if (vals.some((v) => !v.trim())) {
      setError(t('allFieldsRequired'));
      return;
    }
    setSaving(true);
    try {
      // If cropper is still open, auto-crop with current selection before saving
      let finalBlob = imageBlob;
      if (showCropper && cropperRef.current?.hasImage()) {
        const autoCropped = await cropperRef.current.getCroppedBlob();
        if (autoCropped) {
          finalBlob = autoCropped;
          setShowCropper(false);
        }
      }

      const fd = new window.FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (finalBlob) fd.append('image', finalBlob, 'vocab.jpg');

      if (editingVocab) {
        await updateVocab(editingVocab.vocab_id, fd);
      } else {
        await createVocab(fd);
      }
      setModalOpen(false);
      load();
    } catch {
      setError('Error saving');
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deletingVocab) return;
    try {
      await deleteVocab(deletingVocab.vocab_id);
      setDeleteModalOpen(false);
      setDeletingVocab(null);
      load();
    } catch { /* */ }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    setDeleting(true);
    try {
      await deleteMultipleVocabs(selectedIds as number[]);
      setBulkDeleteModalOpen(false);
      setSelectedIds([]);
      load();
    } catch {
      setError('Error deleting words');
    }
    setDeleting(false);
  };

  const [filterCategoryId, setFilterCategoryId] = useState<number | undefined>();
  const [filterTypeId, setFilterTypeId] = useState<number | undefined>();
  const [filterNiveauId, setFilterNiveauId] = useState<number | undefined>();

  const filtered = vocabs.filter((v) => {
    if (filterCategoryId && v.vocab_categorie_id !== filterCategoryId) return false;
    if (filterTypeId && v.vocab_type_id !== filterTypeId) return false;
    if (filterNiveauId && v.vocab_niveau_id !== filterNiveauId) return false;
    if (search) {
      return [v.vocab_de, v.vocab_en, v.vocab_it].some((w) =>
        (w ?? '').toLowerCase().includes(search.toLowerCase())
      );
    }
    return true;
  });

  const columns: Column<Vocab & Record<string, unknown>>[] = [
    {
      key: 'vocab_de',
      header: 'Deutsch',
      render: (v) => <span className="font-medium text-white">{(v as Vocab).vocab_de}</span>,
      sortable: true,
    },
    {
      key: 'vocab_en',
      header: 'English',
      render: (v) => (v as Vocab).vocab_en,
      sortable: true,
    },
    {
      key: 'vocab_it',
      header: 'Italiano',
      render: (v) => (v as Vocab).vocab_it,
      sortable: true,
    },
    {
      key: 'category',
      header: t('category'),
      render: (v) => (
        <span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 rounded-full text-xs font-medium">
          {(v as Vocab).category?.cat_name ?? '-'}
        </span>
      ),
    },
    {
      key: 'type',
      header: t('type'),
      render: (v) => (
        <span className="px-2 py-0.5 bg-amber-900/30 text-amber-400 rounded-full text-xs font-medium">
          {(v as Vocab).type?.vocab_type_name ?? '-'}
        </span>
      ),
    },
    {
      key: 'niveau',
      header: t('niveau'),
      render: (v) => (
        <span className="px-2 py-0.5 bg-green-900/30 text-green-400 rounded-full text-xs font-medium">
          {(v as Vocab).niveau?.niv_niveau ?? '-'}
        </span>
      ),
    },
  ];

  const selectClass = "w-full px-3 py-2 bg-dark-900 border border-dark-600 rounded-xl text-sm text-dark-100 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500";
  const inputClass = selectClass;

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h1 className="text-xl sm:text-2xl font-bold text-white">{t('wordManagement')}</h1>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`${t('search')}...`}
              className="w-full sm:w-auto px-4 py-2 bg-dark-800 border border-dark-600 rounded-xl text-sm text-dark-100 placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-accent-500"
            />
            {canEditDelete && selectedIds.length > 0 && (
              <button
                onClick={() => setBulkDeleteModalOpen(true)}
                className="px-4 py-2 bg-danger-600 text-white rounded-xl text-sm font-medium hover:bg-danger-700 transition-colors"
              >
                🗑️ {t('delete')} ({selectedIds.length})
              </button>
            )}
            <button
              onClick={openCreate}
              className="px-4 py-2 bg-accent-500 text-white rounded-xl text-sm font-medium hover:bg-accent-600 transition-colors"
            >
              + {t('createWord')}
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 p-3 sm:p-4 bg-dark-800 rounded-xl shadow-sm border border-dark-600">
          <select
            className="w-full sm:w-auto px-3 py-2 bg-dark-900 border border-dark-600 rounded-lg text-sm text-dark-100 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
            value={filterCategoryId ?? ''}
            onChange={(e) => setFilterCategoryId(e.target.value ? Number(e.target.value) : undefined)}
          >
            <option value="">{t('allCategories')}</option>
            {categories.map((c) => (
              <option key={c.cat_id} value={c.cat_id}>{c.cat_name}</option>
            ))}
          </select>
          <select
            className="w-full sm:w-auto px-3 py-2 bg-dark-900 border border-dark-600 rounded-lg text-sm text-dark-100 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
            value={filterTypeId ?? ''}
            onChange={(e) => setFilterTypeId(e.target.value ? Number(e.target.value) : undefined)}
          >
            <option value="">{t('allTypes')}</option>
            {types.map((tp) => (
              <option key={tp.vocab_type_id} value={tp.vocab_type_id}>{tp.vocab_type_name}</option>
            ))}
          </select>
          <select
            className="w-full sm:w-auto px-3 py-2 bg-dark-900 border border-dark-600 rounded-lg text-sm text-dark-100 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
            value={filterNiveauId ?? ''}
            onChange={(e) => setFilterNiveauId(e.target.value ? Number(e.target.value) : undefined)}
          >
            <option value="">{t('allNiveaus')}</option>
            {niveaus.map((n) => (
              <option key={n.niv_id} value={n.niv_id}>{n.niv_niveau}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
          </div>
        ) : (
          <DataTable
            columns={columns as Column<Record<string, unknown>>[]}
            data={filtered as (Vocab & Record<string, unknown>)[]}
            keyField="vocab_id"
            selectable={canEditDelete}
            onSelectionChange={setSelectedIds}
            onEdit={canEditDelete ? (v) => openEdit(v as Vocab) : undefined}
            onDelete={canEditDelete ? (v) => { setDeletingVocab(v as Vocab); setDeleteModalOpen(true); } : undefined}
            renderAvatar={(v) => {
              const vocab = v as Vocab;
              return vocab.vocab_img_path ? (
                <img 
                  src={`${config.imageBaseUrl}/${vocab.vocab_img_path}`} 
                  alt="" 
                  className="w-10 h-10 rounded-lg object-cover"
                  onError={(e) => {
                    console.error('Avatar image load failed:', vocab.vocab_img_path, e);
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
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

      {/* Create/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingVocab ? t('editWord') : t('createWord')} wide>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1">{t('germanWord')}</label>
              <input className={inputClass} value={form.vocab_de} onChange={(e) => setForm({ ...form, vocab_de: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1">{t('englishWord')}</label>
              <input className={inputClass} value={form.vocab_en} onChange={(e) => setForm({ ...form, vocab_en: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1">{t('italianWord')}</label>
              <input className={inputClass} value={form.vocab_it} onChange={(e) => setForm({ ...form, vocab_it: e.target.value })} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1">{t('germanDesc')}</label>
              <textarea className={inputClass} rows={3} value={form.vocab_desc_de} onChange={(e) => setForm({ ...form, vocab_desc_de: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1">{t('englishDesc')}</label>
              <textarea className={inputClass} rows={3} value={form.vocab_desc_en} onChange={(e) => setForm({ ...form, vocab_desc_en: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1">{t('italianDesc')}</label>
              <textarea className={inputClass} rows={3} value={form.vocab_desc_it} onChange={(e) => setForm({ ...form, vocab_desc_it: e.target.value })} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1">{t('category')}</label>
              <select className={selectClass} value={form.vocab_categorie_id} onChange={(e) => setForm({ ...form, vocab_categorie_id: e.target.value })}>
                <option value="">--</option>
                {categories.map((c) => <option key={c.cat_id} value={c.cat_id}>{c.cat_name ?? `Kat. ${c.cat_id}`}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1">{t('type')}</label>
              <select className={selectClass} value={form.vocab_type_id} onChange={(e) => setForm({ ...form, vocab_type_id: e.target.value })}>
                <option value="">--</option>
                {types.map((tp) => <option key={tp.vocab_type_id} value={tp.vocab_type_id}>{tp.vocab_type_name ?? `Typ ${tp.vocab_type_id}`}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1">{t('niveau')}</label>
              <select className={selectClass} value={form.vocab_niveau_id} onChange={(e) => setForm({ ...form, vocab_niveau_id: e.target.value })}>
                <option value="">--</option>
                {niveaus.map((n) => <option key={n.niv_id} value={n.niv_id}>{n.niv_niveau ?? `Niveau ${n.niv_id}`}</option>)}
              </select>
            </div>
          </div>

          {/* Image */}
          <div>
            <label className="block text-sm font-medium text-dark-200 mb-1">{t('image')}</label>
            {showCropper ? (
              <ImageCropper
                ref={cropperRef}
                onCropComplete={(blob) => { setImageBlob(blob); setShowCropper(false); }}
                onCancel={() => setShowCropper(false)}
              />
            ) : (
              <div className="flex items-center gap-4">
                {imageBlob ? (
                  <img src={URL.createObjectURL(imageBlob)} alt="" className="w-16 h-16 rounded-xl object-cover" />
                ) : editingVocab?.vocab_img_path ? (
                  <img 
                    src={`${config.imageBaseUrl}/${editingVocab.vocab_img_path}`} 
                    alt="" 
                    className="w-16 h-16 rounded-xl object-cover"
                    onError={(e) => {
                      console.error('Image load failed:', e);
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : null}
                <button
                  onClick={() => setShowCropper(true)}
                  className="px-4 py-2 bg-dark-600 text-dark-200 rounded-xl text-sm hover:bg-dark-500 transition-colors"
                >
                  {t('selectImage')}
                </button>
              </div>
            )}
          </div>

          {error && (
            <p className="text-sm text-danger-600 bg-danger-50 px-4 py-2 rounded-xl">{error}</p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-dark-300 hover:text-white transition-colors">
              {t('cancel')}
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 bg-accent-500 text-white rounded-xl text-sm font-medium hover:bg-accent-600 transition-colors disabled:opacity-50"
            >
              {saving ? t('loading') : t('save')}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} title={t('deleteWord')}>
        <p className="text-dark-300 mb-6">{t('deleteWordConfirm')}</p>
        {deletingVocab && (
          <p className="font-medium text-white mb-6">
            "{deletingVocab.vocab_de}" / "{deletingVocab.vocab_en}" / "{deletingVocab.vocab_it}"
          </p>
        )}
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900">
            {t('cancel')}
          </button>
          <button
            onClick={handleDelete}
            className="px-6 py-2 bg-danger-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 transition-colors"
          >
            {t('delete')}
          </button>
        </div>
      </Modal>

      {/* Bulk Delete Confirmation */}
      <Modal open={bulkDeleteModalOpen} onClose={() => setBulkDeleteModalOpen(false)} title={t('deleteMultipleWords')}>
        <p className="text-dark-300 mb-6">{t('deleteMultipleWordsConfirm')}</p>
        <p className="font-medium text-white mb-6">
          {selectedIds.length} {selectedIds.length === 1 ? t('word') : 'words'} {t('willBeDeleted')}
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setBulkDeleteModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900">
            {t('cancel')}
          </button>
          <button
            onClick={handleBulkDelete}
            disabled={deleting}
            className="px-6 py-2 bg-danger-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            {deleting ? t('loading') : t('delete')}
          </button>
        </div>
      </Modal>
    </AppShell>
  );
}
