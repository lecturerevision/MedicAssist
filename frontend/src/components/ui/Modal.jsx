export default function Modal({
  isOpen,
  onClose,
  title = '',
  children,
  footerActions = null,
  maxWidth = 'max-w-[28rem]', // 'max-w-[28rem]' | 'max-w-2xl' | 'max-w-3xl'
  icon = null
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity animate-fade-in" 
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className={`relative bg-white border border-outline-variant/20 w-full ${maxWidth} rounded-2xl shadow-clinical-xl overflow-hidden z-10 animate-scale-in`}>
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/60">
          <div className="flex items-center gap-3">
            {icon && (
              <div className="w-8 h-8 rounded-lg bg-primary-container/50 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary text-lg">{icon}</span>
              </div>
            )}
            <h3 className="font-headline font-bold text-sm sm:text-[15px] text-on-surface">
              {title}
            </h3>
          </div>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-lg hover:bg-slate-100 flex items-center justify-center"
            aria-label="Close dialog"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-5 overflow-y-auto max-h-[70vh]">
          {children}
        </div>

        {/* Footer Actions */}
        {footerActions && (
          <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/40 flex items-center justify-end gap-3">
            {footerActions}
          </div>
        )}
      </div>
    </div>
  );
}
