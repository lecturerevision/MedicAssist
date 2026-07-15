export default function Card({
  children,
  title = '',
  description = '',
  icon = null,
  headerAction = null,
  footer = null,
  className = '',
  variant = 'default', // 'default' | 'dark' | 'interactive'
  noPadding = false
}) {
  const baseCard = "bg-white border rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-300";
  
  const variants = {
    default: "border-outline-variant/15 shadow-clinical hover:shadow-clinical-md",
    dark: "bg-slate-900 border-slate-800 text-white shadow-lg hover:shadow-xl",
    interactive: "border-outline-variant/15 shadow-clinical hover:border-primary/20 hover:shadow-clinical-md cursor-pointer hover-lift"
  };

  return (
    <div className={`${baseCard} ${variants[variant]} ${className}`}>
      <div className={noPadding ? '' : 'p-5 sm:p-6 space-y-4'}>
        {(title || icon || headerAction) && (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {icon && (
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  variant === 'dark' ? 'bg-slate-800 text-secondary' : 'bg-primary-container/50 text-primary'
                }`}>
                  <span className="material-symbols-outlined text-xl">{icon}</span>
                </div>
              )}
              {title && (
                <div className="min-w-0">
                  <h3 className={`font-headline font-bold text-sm sm:text-[15px] leading-tight truncate ${
                    variant === 'dark' ? 'text-white' : 'text-on-surface'
                  }`}>
                    {title}
                  </h3>
                  {description && (
                    <p className="text-[11px] text-slate-400 font-body mt-0.5 truncate">{description}</p>
                  )}
                </div>
              )}
            </div>
            {headerAction && <div className="flex-shrink-0">{headerAction}</div>}
          </div>
        )}
        <div className="flex-grow">{children}</div>
      </div>
      {footer && (
        <div className={`px-5 sm:px-6 py-3.5 border-t ${
          variant === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-slate-50/70 border-slate-100'
        }`}>
          {footer}
        </div>
      )}
    </div>
  );
}
