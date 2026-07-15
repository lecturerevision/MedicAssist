export default function FormInput({
  label = '',
  type = 'text',
  placeholder = '',
  value,
  onChange,
  required = false,
  icon = null,
  error = '',
  options = [],
  className = '',
  rows = 3,
  disabled = false,
  hint = ''
}) {
  const inputBaseClass = `w-full bg-slate-50/80 border border-slate-200 rounded-lg text-sm text-on-surface placeholder:text-slate-400 
    focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 focus:bg-white
    hover:border-slate-300 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed`;
  
  const inputPaddingClass = icon ? 'pl-10 pr-4 py-2.5' : 'px-4 py-2.5';

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
          {label} {required && <span className="text-health-red">*</span>}
        </label>
      )}
      
      <div className="relative">
        {icon && (
          <span className="material-symbols-outlined text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 text-[18px] pointer-events-none">
            {icon}
          </span>
        )}
        
        {type === 'select' ? (
          <select
            value={value}
            onChange={onChange}
            required={required}
            disabled={disabled}
            className={`${inputBaseClass} ${inputPaddingClass} appearance-none cursor-pointer`}
          >
            {options.map((opt, idx) => (
              <option key={idx} value={opt.value !== undefined ? opt.value : opt}>
                {opt.label !== undefined ? opt.label : opt}
              </option>
            ))}
          </select>
        ) : type === 'textarea' ? (
          <textarea
            rows={rows}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            className={`${inputBaseClass} ${inputPaddingClass} resize-none`}
          />
        ) : (
          <input
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            className={`${inputBaseClass} ${inputPaddingClass}`}
          />
        )}
      </div>

      {hint && !error && (
        <p className="text-[11px] text-slate-400 flex items-center gap-1">
          <span className="material-symbols-outlined text-xs">info</span>
          {hint}
        </p>
      )}

      {error && (
        <p className="text-[11px] font-semibold text-health-red flex items-center gap-1">
          <span className="material-symbols-outlined text-xs">error</span>
          {error}
        </p>
      )}
    </div>
  );
}
