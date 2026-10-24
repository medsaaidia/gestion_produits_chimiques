export function Badge({ children, className = '' }) {
  return <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${className}`}>{children}</span>;
}
export function Card({ children, className = '', ...props }) {
  return <div className={`bg-white rounded-2xl border border-slate-200 shadow-soft ${className}`} {...props}>{children}</div>;
}
export function Button({ variant = 'primary', size = 'md', className = '', children, ...props }) {
  const base = 'inline-flex items-center justify-center font-medium rounded-full transition disabled:opacity-50';
  const variants = {
    primary: 'bg-slate-900 text-white hover:bg-black shadow',
    secondary: 'bg-white border border-slate-200 hover:bg-slate-50',
    ghost: 'hover:bg-slate-100',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    teal: 'bg-teal-600 text-white hover:bg-teal-700 shadow'
  };
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2 text-sm', lg: 'px-5 py-2.5 text-sm' };
  return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>{children}</button>;
}
export function Input(props) {
  return <input {...props} className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm ${props.className || ''}`} />;
}
export function Label({ children, ...props }) {
  return <label className="text-xs font-semibold tracking-wide text-slate-600 uppercase" {...props}>{children}</label>;
}
export function Select(props) {
  return <select {...props} className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-teal-500 text-sm ${props.className || ''}`} />;
}
