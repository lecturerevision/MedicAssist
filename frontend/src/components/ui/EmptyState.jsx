/**
 * EmptyState — Premium empty state placeholder component
 * ────────────────────────────────────────────────────────
 * Used when a data list, table, or section has no content to display.
 * 
 * Props:
 *   icon       - Material icon name (default: "folder_open")
 *   title      - Heading text
 *   description - Body text
 *   action     - Optional CTA button (React node)
 *   variant    - "default" | "compact"
 */
export default function EmptyState({
  icon = 'folder_open',
  title = 'No data yet',
  description = 'There is nothing to display at this time.',
  action = null,
  variant = 'default',
  className = ''
}) {
  const isCompact = variant === 'compact';

  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${isCompact ? 'py-8 px-4' : 'py-12 px-6'} ${className}`}
      style={{ width: '100%', minWidth: 0 }}
    >
      <div className={`${isCompact ? 'w-12 h-12 mb-3' : 'w-16 h-16 mb-4'} rounded-2xl bg-primary-container/40 flex items-center justify-center flex-shrink-0`}>
        <span
          className={`material-symbols-outlined ${isCompact ? 'text-2xl' : 'text-3xl'} text-primary`}
          style={{ fontVariationSettings: "'FILL' 0, 'wght' 300" }}
        >
          {icon}
        </span>
      </div>

      <h3
        className={`font-headline font-bold text-on-surface ${isCompact ? 'text-sm' : 'text-base'} mb-1`}
        style={{ width: '100%', maxWidth: '320px' }}
      >
        {title}
      </h3>

      <p
        className={`text-outline leading-relaxed ${isCompact ? 'text-xs' : 'text-sm'}`}
        style={{ width: '100%', maxWidth: '320px', whiteSpace: 'normal', wordBreak: 'break-word' }}
      >
        {description}
      </p>

      {action && (
        <div className={`${isCompact ? 'mt-3' : 'mt-5'}`}>
          {action}
        </div>
      )}
    </div>
  );
}
