export default function Button({
  children,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost'
  size = 'md', // 'sm' | 'md' | 'lg'
  type = 'button',
  onClick,
  disabled = false,
  loading = false,
  className = '',
  icon = null,
  fullWidth = false
}) {
  const baseStyle = "inline-flex items-center justify-center gap-2 rounded-lg font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed press-effect";
  
  const variants = {
    primary: "bg-primary hover:bg-blue-700 text-white focus:ring-primary/40 shadow-sm hover:shadow-md",
    secondary: "bg-secondary hover:bg-emerald-700 text-white focus:ring-secondary/40 shadow-sm hover:shadow-md",
    outline: "bg-white border border-outline-variant/30 hover:border-primary/30 hover:bg-primary-container/10 text-on-surface focus:ring-primary/20",
    danger: "bg-health-red hover:bg-red-700 text-white focus:ring-red-400/40 shadow-sm hover:shadow-md",
    ghost: "bg-transparent hover:bg-surface-container-low text-on-surface focus:ring-primary/20"
  };

  const sizes = {
    sm: "px-3.5 py-1.5 text-xs",
    md: "px-5 py-2.5 text-xs sm:text-sm",
    lg: "px-7 py-3 text-sm sm:text-base"
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {loading ? (
        <span className="material-symbols-outlined animate-spin text-[16px] sm:text-lg">sync</span>
      ) : icon ? (
        <span className="material-symbols-outlined text-[16px] sm:text-lg">{icon}</span>
      ) : null}
      <span>{children}</span>
    </button>
  );
}
