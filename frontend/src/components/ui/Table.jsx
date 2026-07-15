import EmptyState from './EmptyState';
import { SkeletonTableRow } from './Skeleton';

export default function Table({
  headers = [],
  data = [],
  renderRow,
  emptyMessage = "No records found.",
  emptyIcon = "folder_open",
  emptyDescription = "There is nothing to display at this time.",
  emptyAction = null,
  loading = false,
  loadingRows = 5,
  className = ''
}) {
  return (
    <div className={`w-full overflow-hidden bg-white border border-outline-variant/15 rounded-xl shadow-clinical ${className}`}>
      <div className="overflow-x-auto">
        <table className="responsive-table w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-100">
              {headers.map((header, idx) => (
                <th
                  key={idx}
                  className={`px-4 py-3.5 font-bold text-slate-400 uppercase tracking-wider text-[10px] whitespace-nowrap ${header.className || ''}`}
                >
                  {header.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading ? (
              Array.from({ length: loadingRows }).map((_, i) => (
                <SkeletonTableRow key={i} columns={headers.length} />
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={headers.length}>
                  <EmptyState
                    icon={emptyIcon}
                    title={emptyMessage}
                    description={emptyDescription}
                    action={emptyAction}
                    variant="compact"
                  />
                </td>
              </tr>
            ) : (
              data.map((item, index) => renderRow(item, index))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
