import { useEffect, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Modal } from '../components/ui/Modal';
import { useTranslation } from '../i18n/useTranslation';
import { useAuth } from '../hooks/useAuth';
import {
  getUserCategoriesList,
  createUserCategory,
  updateUserCategory,
  deleteUserCategory,
} from '../api/userCategoryApi';
import type { Category } from '../types';

export function FachbereichePage() {
  const { t } = useTranslation();
  const { language } = useAuth();
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [nameDe, setNameDe] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [nameIt, setNameIt] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      setItems(await getUserCategoriesList(language));
    } catch { /* */ }
    setLoading(false);
  };

  useEffect(() => { load(); }, [language]);

  const handleSave = async () => {
    if (!nameDe.trim() || !nameEn.trim() || !nameIt.trim()) {
      setError(t('allFieldsRequired'));
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updateUserCategory(editing.cat_id, nameDe.trim(), nameEn.trim(), nameIt.trim());
      } else {
        await createUserCategory(nameDe.trim(), nameEn.trim(), nameIt.trim());
      }
      setModalOpen(false);
      setEditing(null);
      setNameDe('');
      setNameEn('');
      setNameIt('');
      load();
    } catch {
      setError('Error saving');
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteUserCategory(deleting.cat_id);
      setDeleteModalOpen(false);
      setDeleting(null);
      load();
    } catch {
      setError('Error deleting');
    }
  };

  const openCreate = () => {
    setEditing(null);
    setNameDe('');
    setNameEn('');
    setNameIt('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item: Category) => {
    setEditing(item);
    setNameDe(item.cat_name_de ?? '');
    setNameEn(item.cat_name_en ?? '');
    setNameIt(item.cat_name_it ?? '');
    setError('');
    setModalOpen(true);
  };

  const inputClass = "w-full px-3 py-2 bg-dark-900 border border-dark-600 rounded-xl text-sm text-dark-100 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500";

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h1 className="text-xl sm:text-2xl font-bold text-white">{t('fachbereichManagement')}</h1>
          <button
            onClick={openCreate}
            className="px-4 py-2 bg-accent-500 text-white rounded-xl text-sm font-medium hover:bg-accent-600 transition-colors"
          >
            + {t('createFachbereich')}
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 text-dark-400">{t('noData')}</div>
        ) : (
          <div className="bg-dark-800 rounded-2xl border border-dark-600 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-600">
                  <th className="text-left px-3 sm:px-6 py-3 text-sm font-medium text-dark-300">ID</th>
                  <th className="text-left px-3 sm:px-6 py-3 text-sm font-medium text-dark-300">{t('fachbereich')}</th>
                  <th className="text-right px-3 sm:px-6 py-3 text-sm font-medium text-dark-300">{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.cat_id} className="border-b border-dark-700 hover:bg-dark-700/50 transition-colors">
                    <td className="px-3 sm:px-6 py-3 text-sm text-dark-400">{item.cat_id}</td>
                    <td className="px-3 sm:px-6 py-3 text-sm text-white font-medium">{item.cat_name}</td>
                    <td className="px-3 sm:px-6 py-3 text-right">
                      <button
                        onClick={() => openEdit(item)}
                        className="px-3 py-1 text-xs font-medium text-accent-500 hover:bg-accent-500/10 rounded-lg transition-colors mr-2"
                      >
                        {t('edit')}
                      </button>
                      <button
                        onClick={() => { setDeleting(item); setDeleteModalOpen(true); }}
                        className="px-3 py-1 text-xs font-medium text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        {t('delete')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} title={editing ? t('editFachbereich') : t('createFachbereich')}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-dark-200 mb-1">{t('fachbereich')} (Deutsch)</label>
            <input
              className={inputClass}
              value={nameDe}
              onChange={(e) => setNameDe(e.target.value)}
              placeholder="z.B. Elektrotechnik"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-200 mb-1">{t('fachbereich')} (English)</label>
            <input
              className={inputClass}
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder="e.g. Electrical Engineering"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-200 mb-1">{t('fachbereich')} (Italiano)</label>
            <input
              className={inputClass}
              value={nameIt}
              onChange={(e) => setNameIt(e.target.value)}
              placeholder="es. Elettrotecnica"
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
          </div>
          {error && <p className="text-sm text-danger-600 bg-danger-50 px-4 py-2 rounded-xl">{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => { setModalOpen(false); setEditing(null); }} className="px-4 py-2 text-sm text-dark-300 hover:text-white">
              {t('cancel')}
            </button>
            <button onClick={handleSave} disabled={saving} className="px-6 py-2 bg-accent-500 text-white rounded-xl text-sm font-medium hover:bg-accent-600 transition-colors disabled:opacity-50">
              {saving ? t('loading') : t('save')}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} title={t('deleteFachbereich')}>
        <p className="text-dark-300 mb-4">{t('deleteFachbereichConfirm')}</p>
        {deleting && <p className="font-medium text-white mb-6">"{deleting.cat_name}"</p>}
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteModalOpen(false)} className="px-4 py-2 text-sm text-dark-300 hover:text-white">{t('cancel')}</button>
          <button onClick={handleDelete} className="px-6 py-2 bg-danger-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 transition-colors">{t('delete')}</button>
        </div>
      </Modal>
    </AppShell>
  );
}
