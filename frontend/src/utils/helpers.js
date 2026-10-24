export const fmtDate = (d) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('fr-TN'); } catch { return d; }
};
export const daysUntil = (d) => {
  if (!d) return null;
  const diff = (new Date(d) - new Date()) / (1000*60*60*24);
  return Math.ceil(diff);
};
export const dangerColor = (classe) => {
  if (!classe) return 'bg-slate-100 text-slate-700';
  const c = classe.toLowerCase();
  if (c.includes('corrosif')) return 'bg-orange-100 text-orange-800 border-orange-200';
  if (c.includes('inflammable')) return 'bg-red-100 text-red-800 border-red-200';
  if (c.includes('toxique')) return 'bg-violet-100 text-violet-800 border-violet-200';
  if (c.includes('oxydant')) return 'bg-amber-100 text-amber-800 border-amber-200';
  return 'bg-slate-100 text-slate-800 border-slate-200';
};
export const stockStatus = (q, seuil) => {
  const qty = Number(q), s = Number(seuil || 5);
  if (qty <= 0) return { label: 'Rupture', cls: 'bg-red-600 text-white', dot: 'bg-red-600' };
  if (qty <= s) return { label: 'Critique', cls: 'bg-amber-500 text-white', dot: 'bg-amber-500' };
  if (qty <= s*2) return { label: 'À surveiller', cls: 'bg-blue-500 text-white', dot: 'bg-blue-500' };
  return { label: 'OK', cls: 'bg-emerald-500 text-white', dot: 'bg-emerald-500' };
};
