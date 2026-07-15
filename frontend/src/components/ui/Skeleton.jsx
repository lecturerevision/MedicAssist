/**
 * Skeleton Loader Components
 * ──────────────────────────
 * Shimmer-based placeholder components for loading states.
 * Provides visual feedback while data is being fetched.
 */

/* ─── Primitive Shapes ─── */
export function SkeletonLine({ width = '100%', height = '14px', className = '' }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ width, height }}
    />
  );
}

export function SkeletonCircle({ size = 40, className = '' }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ width: size, height: size, borderRadius: '50%' }}
    />
  );
}

export function SkeletonRect({ width = '100%', height = '120px', className = '' }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ width, height, borderRadius: '12px' }}
    />
  );
}

/* ─── Composite Patterns ─── */

/** Card skeleton — mimics a dashboard stat card */
export function SkeletonCard({ className = '' }) {
  return (
    <div className={`bg-white rounded-xl border border-outline-variant/10 p-5 space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <SkeletonCircle size={36} />
        <SkeletonLine width="60px" height="10px" />
      </div>
      <SkeletonLine width="50%" height="24px" />
      <SkeletonLine width="80%" height="10px" />
      <SkeletonLine width="100%" height="6px" />
    </div>
  );
}

/** Table row skeleton — mimics a data row */
export function SkeletonTableRow({ columns = 4 }) {
  return (
    <tr className="border-b border-slate-50">
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="p-4">
          <SkeletonLine
            width={i === 0 ? '140px' : i === columns - 1 ? '80px' : '100px'}
            height="12px"
          />
        </td>
      ))}
    </tr>
  );
}

/** Table skeleton — full table placeholder */
export function SkeletonTable({ rows = 5, columns = 4, className = '' }) {
  return (
    <div className={`bg-white rounded-xl border border-outline-variant/10 overflow-hidden ${className}`}>
      {/* Header */}
      <div className="flex gap-6 p-4 bg-slate-50/80 border-b border-slate-100">
        {Array.from({ length: columns }).map((_, i) => (
          <SkeletonLine key={i} width={i === 0 ? '100px' : '80px'} height="10px" />
        ))}
      </div>
      {/* Rows */}
      <table className="w-full">
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <SkeletonTableRow key={i} columns={columns} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Profile skeleton — mimics a user profile card */
export function SkeletonProfile({ className = '' }) {
  return (
    <div className={`bg-white rounded-xl border border-outline-variant/10 p-6 ${className}`}>
      <div className="flex items-center gap-4 mb-6">
        <SkeletonCircle size={56} />
        <div className="space-y-2 flex-1">
          <SkeletonLine width="40%" height="18px" />
          <SkeletonLine width="25%" height="12px" />
        </div>
      </div>
      <div className="space-y-3">
        <SkeletonLine height="12px" />
        <SkeletonLine height="12px" />
        <SkeletonLine width="70%" height="12px" />
      </div>
    </div>
  );
}

/** List item skeleton — mimics a notification or appointment list item */
export function SkeletonListItem({ className = '' }) {
  return (
    <div className={`flex items-center gap-3 p-3 ${className}`}>
      <SkeletonCircle size={40} />
      <div className="flex-1 space-y-2">
        <SkeletonLine width="60%" height="12px" />
        <SkeletonLine width="40%" height="10px" />
      </div>
      <SkeletonLine width="50px" height="24px" />
    </div>
  );
}

/** Dashboard grid skeleton — mimics the overview grid layout */
export function SkeletonDashboard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-fade-in">
      {/* Large card */}
      <div className="md:col-span-8">
        <SkeletonCard />
        <div className="grid grid-cols-3 gap-4 mt-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
      {/* Side cards */}
      <div className="md:col-span-4 space-y-4">
        <SkeletonCard />
        <SkeletonListItem />
        <SkeletonListItem />
        <SkeletonListItem />
      </div>
    </div>
  );
}

export function SkeletonList({ count = 3, className = '' }) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonListItem key={i} />
      ))}
    </div>
  );
}

export default {
  SkeletonLine,
  SkeletonCircle,
  SkeletonRect,
  SkeletonCard,
  SkeletonTableRow,
  SkeletonTable,
  SkeletonProfile,
  SkeletonListItem,
  SkeletonList,
  SkeletonDashboard,
};

