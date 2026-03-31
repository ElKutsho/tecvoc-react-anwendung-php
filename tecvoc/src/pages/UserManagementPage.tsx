import { useEffect, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../i18n/useTranslation';
import { getUsers, createUser, deleteUser, updateUser, deleteMultipleUsers, type CreateUserData } from '../api/userApi';
import { getRoles, getUserCategories } from '../api/lookupApi';
import type { User, Role, Category } from '../types';

const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-purple-900/50 text-purple-400',
  teacher: 'bg-blue-900/50 text-blue-400',
  student: 'bg-green-900/50 text-green-400',
};

const STUFEN = ['1', '2', '3', '4', '5'];

const emptyForm = {
  user_surname: '',
  user_lastname: '',
  user_login: '',
  user_password: '',
  user_role_id: '',
  user_class: '',
  user_cat_id: '',
};

export function UserManagementPage() {
  const { role, language } = useAuth();
  const { t } = useTranslation();
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [userCategories, setUserCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [bulkDeleteModalOpen, setBulkDeleteModalOpen] = useState(false);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [selectedIds, setSelectedIds] = useState<unknown[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [usersData, rolesData, ucData] = await Promise.all([getUsers(), getRoles(), getUserCategories(language)]);
      setUsers(usersData);
      setRoles(rolesData);
      setUserCategories(ucData);
    } catch { /* */ }
    setLoading(false);
  };

  useEffect(() => { load(); }, [language]);

  const handleCreate = async () => {
    if (!form.user_surname || !form.user_lastname || !form.user_login || !form.user_password || !form.user_role_id) {
      setError(t('allFieldsRequired'));
      return;
    }
    setSaving(true);
    try {
      const data: CreateUserData = {
        ...form,
        user_role_id: Number(form.user_role_id),
        user_class: form.user_class ? Number(form.user_class) : null,
        user_cat_id: form.user_cat_id ? Number(form.user_cat_id) : null,
      };
      await createUser(data);
      setModalOpen(false);
      setForm(emptyForm);
      load();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error creating user';
      setError(msg);
    }
    setSaving(false);
  };

  const handleUpdate = async () => {
    if (!editingUser) return;
    if (!form.user_surname || !form.user_lastname || !form.user_login || !form.user_role_id) {
      setError(t('allFieldsRequired'));
      return;
    }
    setSaving(true);
    try {
      const data: Partial<CreateUserData> = {
        user_surname: form.user_surname,
        user_lastname: form.user_lastname,
        user_login: form.user_login,
        user_role_id: Number(form.user_role_id),
        user_class: form.user_class ? Number(form.user_class) : null,
        user_cat_id: form.user_cat_id ? Number(form.user_cat_id) : null,
      };
      if (form.user_password) {
        data.user_password = form.user_password;
      }
      await updateUser(editingUser.user_id, data);
      setModalOpen(false);
      setEditingUser(null);
      setForm(emptyForm);
      load();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error updating user';
      setError(msg);
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deletingUser) return;
    try {
      await deleteUser(deletingUser.user_id);
      setDeleteModalOpen(false);
      setDeletingUser(null);
      load();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error deleting user';
      console.error('Delete error:', err);
      setError(message);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    setDeleting(true);
    try {
      await deleteMultipleUsers(selectedIds as number[]);
      setBulkDeleteModalOpen(false);
      setSelectedIds([]);
      load();
    } catch {
      setError('Error deleting users');
    }
    setDeleting(false);
  };

  const [filterRoleId, setFilterRoleId] = useState<number | undefined>();
  const [filterStufe, setFilterStufe] = useState('');
  const [filterCatId, setFilterCatId] = useState<number | undefined>();

  const filtered = users.filter((u) => {
    if (filterRoleId && u.user_role_id !== filterRoleId) return false;
    if (filterStufe && u.user_class !== Number(filterStufe)) return false;
    if (filterCatId && u.user_cat_id !== filterCatId) return false;
    if (search) {
      return `${u?.user_surname ?? ''} ${u?.user_lastname ?? ''} ${u?.user_login ?? ''}`.toLowerCase().includes(search.toLowerCase());
    }
    return true;
  });

  // Role options based on current user's role — fetched from DB
  const roleOptions = role === 'admin'
    ? roles.filter(r => r.role_name.toLowerCase() !== 'admin')
    : roles.filter(r => r.role_name.toLowerCase() === 'student');

  const columns: Column<User & Record<string, unknown>>[] = [
    {
      key: 'name',
      header: `${t('surname')} / ${t('lastname')}`,
      render: (u) => (
        <span className="font-medium text-white">{(u as User).user_surname} {(u as User).user_lastname}</span>
      ),
      sortable: true,
    },
    {
      key: 'user_login',
      header: t('username'),
      render: (u) => (
        <span className="text-accent-500">{(u as User).user_login}</span>
      ),
      sortable: true,
    },
    {
      key: 'role',
      header: t('role'),
      render: (u) => {
        const roleName = (u as User).role?.role_name?.toLowerCase() ?? '';
        return (
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ROLE_COLORS[roleName] ?? 'bg-dark-600 text-dark-200'}`}>
            {t((roleName as 'admin' | 'teacher' | 'student') || 'student')}
          </span>
        );
      },
    },
    {
      key: 'user_class',
      header: t('stufe'),
      render: (u) => {
        const cls = (u as User).user_class;
        return cls ? <span className="px-2 py-0.5 bg-indigo-900/30 text-indigo-400 rounded-full text-xs font-medium">{cls}</span> : '-';
      },
      sortable: true,
    },
    {
      key: 'user_category',
      header: t('fachbereich'),
      render: (u) => {
        const cat = (u as User).user_category;
        return cat ? <span className="px-2 py-0.5 bg-teal-900/30 text-teal-400 rounded-full text-xs font-medium">{cat.cat_name}</span> : '-';
      },
    },
    {
      key: 'user_lastlogin',
      header: t('lastLogin'),
      render: (u) => {
        const d = (u as User).user_lastlogin;
        return <span className="text-dark-300 text-xs">{d ? new Date(d).toLocaleString() : '-'}</span>;
      },
    },
  ];

  const inputClass = "w-full px-3 py-2 bg-dark-900 border border-dark-600 rounded-xl text-sm text-dark-100 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500";

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h1 className="text-xl sm:text-2xl font-bold text-white">{t('userManagement')}</h1>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`${t('search')}...`}
              className="w-full sm:w-auto px-4 py-2 bg-dark-800 border border-dark-600 rounded-xl text-sm text-dark-100 placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-accent-500"
            />
            {(role === 'admin' || role === 'teacher') && selectedIds.length > 0 && (
              <button
                onClick={() => setBulkDeleteModalOpen(true)}
                className="px-4 py-2 bg-danger-600 text-white rounded-xl text-sm font-medium hover:bg-danger-700 transition-colors"
              >
                🗑️ {t('delete')} ({selectedIds.length})
              </button>
            )}
            <button
              onClick={() => { setForm(emptyForm); setError(''); setModalOpen(true); }}
              className="px-4 py-2 bg-accent-500 text-white rounded-xl text-sm font-medium hover:bg-accent-600 transition-colors"
            >
              + {t('createUser')}
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 p-3 sm:p-4 bg-dark-800 rounded-xl shadow-sm border border-dark-600">
          <select
            className="w-full sm:w-auto px-3 py-2 bg-dark-900 border border-dark-600 rounded-lg text-sm text-dark-100 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
            value={filterRoleId ?? ''}
            onChange={(e) => setFilterRoleId(e.target.value ? Number(e.target.value) : undefined)}
          >
            <option value="">{t('role')}: {t('allCategories').split(' ')[0]}</option>
            {roles.map((r) => (
              <option key={r.role_id} value={r.role_id}>{r.role_name}</option>
            ))}
          </select>
          <select
            className="w-full sm:w-auto px-3 py-2 bg-dark-900 border border-dark-600 rounded-lg text-sm text-dark-100 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
            value={filterStufe}
            onChange={(e) => setFilterStufe(e.target.value)}
          >
            <option value="">{t('allStufen')}</option>
            {STUFEN.map((s) => (
              <option key={s} value={s}>{t('stufe')} {s}</option>
            ))}
          </select>
          <select
            className="w-full sm:w-auto px-3 py-2 bg-dark-900 border border-dark-600 rounded-lg text-sm text-dark-100 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
            value={filterCatId ?? ''}
            onChange={(e) => setFilterCatId(e.target.value ? Number(e.target.value) : undefined)}
          >
            <option value="">{t('allFachbereiche')}</option>
            {userCategories.map((uc) => (
              <option key={uc.cat_id} value={uc.cat_id}>{uc.cat_name}</option>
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
            data={filtered as (User & Record<string, unknown>)[]}
            keyField="user_id"
            selectable={role === 'admin' || role === 'teacher'}
            onSelectionChange={setSelectedIds}
            onEdit={(u) => {
              const user = u as User;
              setEditingUser(user);
              setForm({
                user_surname: user.user_surname,
                user_lastname: user.user_lastname,
                user_login: user.user_login,
                user_password: '',
                user_role_id: String(user.user_role_id),
                user_class: user.user_class != null ? String(user.user_class) : '',
                user_cat_id: user.user_cat_id != null ? String(user.user_cat_id) : '',
              });
              setError('');
              setModalOpen(true);
            }}
            onDelete={(role === 'admin' || role === 'teacher') ? (u) => { setDeletingUser(u as User); setDeleteModalOpen(true); } : undefined}
            renderAvatar={(u) => {
              const user = u as User;
              return (
                <div className="w-10 h-10 rounded-full bg-accent-500/20 flex items-center justify-center">
                  <span className="text-accent-500 font-medium text-sm">
                    {user.user_surname?.[0] ?? ''}{user.user_lastname?.[0] ?? ''}
                  </span>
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

      {/* Create/Edit User Modal */}
      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditingUser(null); }} title={editingUser ? t('editUser') : t('createUser')}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1">{t('surname')}</label>
              <input className={inputClass} value={form.user_surname} onChange={(e) => setForm({ ...form, user_surname: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1">{t('lastname')}</label>
              <input className={inputClass} value={form.user_lastname} onChange={(e) => setForm({ ...form, user_lastname: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-200 mb-1">{t('username')}</label>
            <input className={inputClass} value={form.user_login} onChange={(e) => setForm({ ...form, user_login: e.target.value })} />
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-200 mb-1">{t('password')} {!editingUser && <span className="text-danger-600">*</span>}</label>
            <input type="password" className={inputClass} placeholder={editingUser ? t('leaveBlankToKeepCurrent') : ''} value={form.user_password} onChange={(e) => setForm({ ...form, user_password: e.target.value })} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1">{t('role')}</label>
              <select className={inputClass} value={form.user_role_id} onChange={(e) => setForm({ ...form, user_role_id: e.target.value })}>
                <option value="">--</option>
                {roleOptions.map((r) => <option key={r.role_id} value={r.role_id}>{r.role_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1">{t('stufe')}</label>
              <select className={inputClass} value={form.user_class} onChange={(e) => setForm({ ...form, user_class: e.target.value })}>
                <option value="">--</option>
                {STUFEN.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1">{t('fachbereich')}</label>
              <select className={inputClass} value={form.user_cat_id} onChange={(e) => setForm({ ...form, user_cat_id: e.target.value })}>
                <option value="">--</option>
                {userCategories.map((uc) => <option key={uc.cat_id} value={uc.cat_id}>{uc.cat_name}</option>)}
              </select>
            </div>
          </div>

          {error && <p className="text-sm text-danger-600 bg-danger-50 px-4 py-2 rounded-xl">{error}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => { setModalOpen(false); setEditingUser(null); setError(''); }} className="px-4 py-2 text-sm text-dark-300 hover:text-white">
              {t('cancel')}
            </button>
            <button
              onClick={editingUser ? handleUpdate : handleCreate}
              disabled={saving}
              className="px-6 py-2 bg-accent-500 text-white rounded-xl text-sm font-medium hover:bg-accent-600 transition-colors disabled:opacity-50"
            >
              {saving ? t('loading') : editingUser ? t('save') : t('create')}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} title={t('deleteUser')}>
        <p className="text-dark-300 mb-6">{t('deleteUserConfirm')}</p>
        {deletingUser && (
          <p className="font-medium text-white mb-6">
            {deletingUser.user_surname} {deletingUser.user_lastname} ({deletingUser.user_login})
          </p>
        )}
        {error && <p className="text-sm text-danger-600 bg-danger-50 px-4 py-2 rounded-xl mb-4">{error}</p>}
        <div className="flex justify-end gap-3">
          <button onClick={() => { setDeleteModalOpen(false); setError(''); }} className="px-4 py-2 text-sm text-dark-300 hover:text-white">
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
      <Modal open={bulkDeleteModalOpen} onClose={() => setBulkDeleteModalOpen(false)} title={t('deleteMultipleUsers')}>
        <p className="text-dark-300 mb-6">{t('deleteMultipleUsersConfirm')}</p>
        <p className="font-medium text-white mb-6">
          {selectedIds.length} {selectedIds.length === 1 ? t('user') : 'users'} {t('willBeDeleted')}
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
