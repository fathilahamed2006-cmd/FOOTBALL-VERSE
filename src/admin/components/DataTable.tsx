import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import type { SortDirection } from '../types/admin';

export interface DataColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  sortKey?: string;
  render: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: DataColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  sortKey?: string;
  sortDir?: SortDirection;
  onSort?: (key: string) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  compact?: boolean;
  footer?: ReactNode;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  sortKey,
  sortDir,
  onSort,
  emptyTitle = 'No matching records',
  emptyDescription = 'Try clearing active filters or search queries.',
  compact = false,
  footer,
}: DataTableProps<T>) {
  const cellPad = compact ? 'px-3.5 py-2.5' : 'px-4 py-3';

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200">
              {columns.map((col) => {
                const isSortable = Boolean(col.sortKey && onSort);
                const activeSort = col.sortKey && sortKey === col.sortKey;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    } ${col.className || ''}`}
                  >
                    {isSortable ? (
                      <button
                        type="button"
                        onClick={() => onSort!(col.sortKey!)}
                        className={`inline-flex items-center gap-1 hover:text-slate-900 ${
                          col.align === 'right' ? 'flex-row-reverse' : ''
                        }`}
                      >
                        <span>{col.header}</span>
                        {activeSort ? (
                          sortDir === 'asc' ? (
                            <ArrowUp className="w-3 h-3 text-blue-600" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="w-3 h-3 text-blue-600" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-slate-400" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-10 text-center">
                  <p className="text-[14px] font-medium text-slate-800">{emptyTitle}</p>
                  <p className="text-[12px] text-slate-500 mt-1">{emptyDescription}</p>
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={rowKey(row)} className="hover:bg-slate-50/70 transition-colors">
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`${cellPad} text-[13px] text-slate-700 align-middle ${
                        col.align === 'right' ? 'text-right' : 'text-left'
                      } ${col.className || ''}`}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {footer}
    </div>
  );
}
