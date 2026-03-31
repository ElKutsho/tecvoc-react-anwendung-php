import { useState, type ReactNode } from 'react';

export interface Column<T> {
  key: string;
  header: string;
  render?: (item: T) => ReactNode;
  sortable?: boolean;
  className?: string;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  keyField: string;
  selectable?: boolean;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  onSelectionChange?: (selected: unknown[]) => void;
  renderAvatar?: (item: T) => ReactNode;
  actionsLabel?: string;
  editLabel?: string;
  deleteLabel?: string;
  emptyMessage?: string;
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  keyField,
  selectable,
  onEdit,
  onDelete,
  onSelectionChange,
  renderAvatar,
  actionsLabel = 'Actions',
  editLabel = 'Edit',
  deleteLabel = 'Delete',
  emptyMessage = 'No data',
}: Props<T>) {
  const [selected, setSelected] = useState<Set<unknown>>(new Set());
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  const updateSelection = (next: Set<unknown>) => {
    setSelected(next);
    onSelectionChange?.(Array.from(next));
  };

  const toggleAll = () => {
    if (selected.size === data.length) {
      updateSelection(new Set());
    } else {
      updateSelection(new Set(data.map((d) => d[keyField])));
    }
  };

  const toggleOne = (key: unknown) => {
    const next = new Set(selected);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    updateSelection(next);
  };

  const handleSort = (key: string) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  const sorted = sortKey
    ? [...data].sort((a, b) => {
        const av = a[sortKey], bv = b[sortKey];
        const cmp = String(av ?? '').localeCompare(String(bv ?? ''));
        return sortAsc ? cmp : -cmp;
      })
    : data;

  const hasActions = onEdit || onDelete;

  return (
    <div className="bg-dark-800 rounded-xl shadow-sm border border-dark-600 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-dark-600 bg-dark-900/50">
              {selectable && (
                <th className="w-12 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={data.length > 0 && selected.size === data.length}
                    onChange={toggleAll}
                    className="rounded border-dark-500 bg-dark-700 text-accent-500 focus:ring-accent-500"
                  />
                </th>
              )}
              {renderAvatar && <th className="w-12 px-2 py-3" />}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-left text-xs font-medium text-dark-300 uppercase tracking-wider whitespace-nowrap ${col.sortable ? 'cursor-pointer select-none hover:text-dark-100' : ''} ${col.className || ''}`}
                  onClick={col.sortable ? () => handleSort(col.key) : undefined}
                >
                  <div className="flex items-center gap-1">
                    {col.header}
                    {col.sortable && sortKey === col.key && (
                      <span className="text-accent-500">{sortAsc ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
              ))}
              {hasActions && (
                <td className="px-4 py-3 text-right text-xs font-medium text-dark-300 uppercase tracking-wider">
                  {actionsLabel}
                </td>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-700">
            {sorted.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0) + (renderAvatar ? 1 : 0) + (hasActions ? 1 : 0)}
                  className="px-4 py-12 text-center text-dark-400"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              sorted.map((item) => {
                const key = item[keyField];
                return (
                  <tr key={String(key)} className="hover:bg-dark-700/50 transition-colors">
                    {selectable && (
                      <td className="w-12 px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selected.has(key)}
                          onChange={() => toggleOne(key)}
                          className="rounded border-dark-500 bg-dark-700 text-accent-500 focus:ring-accent-500"
                        />
                      </td>
                    )}
                    {renderAvatar && (
                      <td className="w-12 px-2 py-3">{renderAvatar(item)}</td>
                    )}
                    {columns.map((col) => (
                      <td key={col.key} className={`px-4 py-3 text-xs sm:text-sm text-dark-200 ${col.className || ''}`}>
                        {col.render ? col.render(item) : String(item[col.key] ?? '')}
                      </td>
                    ))}
                    {hasActions && (
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          {onEdit && (
                            <button
                              onClick={() => onEdit(item)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-dark-200 bg-dark-600 rounded-lg hover:bg-dark-500 transition-colors"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                              {editLabel}
                            </button>
                          )}
                          {onDelete && (
                            <button
                              onClick={() => onDelete(item)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-danger-500 bg-danger-50 rounded-lg hover:bg-red-900/50 transition-colors"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                              {deleteLabel}
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
