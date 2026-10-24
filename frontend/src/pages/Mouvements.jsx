import { useEffect, useState } from 'react';
import api from '../services/api';
import { ArrowLeftRight, Search, Filter } from 'lucide-react';

export default function Mouvements() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [type, setType] = useState('');
  const [search, setSearch] = useState('');

  const fetch = async () => {
    const { data } = await api.get('/mouvements', { params: { type: type || undefined, search: search || undefined, limit: 50 } });
    setRows(data.rows); setTotal(data.total);
  };
  useEffect(() => { fetch(); }, [type]);
  useEffect(() => { const t = setTimeout(fetch, 350); return () => clearTimeout(t); }, [search]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-[26px] font-extrabold flex items-center gap-2"><ArrowLeftRight className="text-teal-600" /> Mouvements de stock</h1>
        <p className="text-sm text-slate-500">{total} mouvements • Traçabilité complète des entrées et sorties.</p>
      </div>

      <div className="bg-white rounded-2xl border p-3 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2 bg-slate-100 rounded-full px-4 py-2 border">
          <Search size={16} className="text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher motif, utilisateur…" className="bg-transparent outline-none text-sm w-full" />
        </div>
        <div className="flex gap-2">
          <select value={type} onChange={e => setType(e.target.value)} className="px-4 py-2.5 rounded-full border bg-white text-sm">
            <option value="">Tous types</option>
            <option value="entree">Entrées</option>
            <option value="sortie">Sorties</option>
          </select>
          <span className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-full bg-slate-50 border text-xs"><Filter size={14} /> {rows.length} résultats</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border shadow-soft overflow-hidden">
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Produit</th>
                <th className="text-left px-4 py-3">Type</th>
                <th className="text-left px-4 py-3">Qté</th>
                <th className="text-left px-4 py-3">Motif</th>
                <th className="text-left px-4 py-3">Utilisateur</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(m => (
                <tr key={m.id} className="border-b last:border-0 hover:bg-slate-50">
                  <td className="px-4 py-3 whitespace-nowrap text-xs">{new Date(m.created_at).toLocaleString('fr-TN')}</td>
                  <td className="px-4 py-3"><div className="font-medium">{m.produit_nom}</div><div className="text-xs text-slate-500">{m.produit_formule}</div></td>
                  <td className="px-4 py-3"><span className={`px-2.5 py-1 rounded-full text-xs font-bold ${m.type === 'entree' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{m.type}</span></td>
                  <td className="px-4 py-3 font-bold">{m.quantite}</td>
                  <td className="px-4 py-3">{m.motif || '—'}</td>
                  <td className="px-4 py-3">{m.utilisateur}</td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Aucun mouvement trouvé.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
