import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cn } from '../../lib/cn';
import { useLanguage } from '../../contexts/LanguageContext';

export default function DataTable({ columns, rows, sort, onSort, empty, onRowClick, loading = false, skeletonRows = 5 }) {
  const { t } = useLanguage();

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[680px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line bg-card">
            {columns.map((column) => {
              const active = sort?.key === column.key;
              return (
                <th
                  key={column.key}
                  scope="col"
                  className={cn('whitespace-nowrap px-4 py-3.5 text-start align-middle font-medium', column.headerClassName)}
                >
                  {column.sortable && onSort ? (
                    <button
                      type="button"
                      onClick={() => onSort(column.key)}
                      className={cn(
                        'inline-flex items-center gap-1.5 transition-colors hover:text-ink-2',
                        active ? 'text-ink-2' : 'text-muted'
                      )}
                    >
                      <span className="th-label">{column.header}</span>
                      {active ? (
                        sort.dir === 'asc' ? (
                          <ArrowUp size={13} />
                        ) : (
                          <ArrowDown size={13} />
                        )
                      ) : (
                        <ArrowUpDown size={13} className="opacity-50" />
                      )}
                    </button>
                  ) : (
                    <span className="th-label">{column.header}</span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {loading
            ? Array.from({ length: skeletonRows }).map((_, rowIndex) => (
                <tr key={`skeleton-${rowIndex}`}>
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-4">
                      <div className="h-3.5 animate-pulse rounded-md bg-bg" style={{ width: `${55 + ((rowIndex * 13) % 35)}%` }} />
                    </td>
                  ))}
                </tr>
              ))
            : rows.map((row, index) => (
                <tr
                  key={row.id ?? index}
                  className={cn('row-hover', onRowClick && 'cursor-pointer')}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((column) => (
                    <td key={column.key} className={cn('h-16 px-4 py-3 align-middle text-[13px] text-ink-2', column.className)}>
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>

      {!loading && rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-dashed border-line-strong text-muted">
            <ArrowUpDown size={18} />
          </span>
          <p className="text-sm font-medium text-ink">{t('common.noResults')}</p>
          <p className="mt-1 text-xs text-muted">{t('common.noResultsDesc')}</p>
          {empty}
        </div>
      ) : null}
    </div>
  );
}
