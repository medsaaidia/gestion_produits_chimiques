import { useEffect, useState } from 'react';
import api from '../services/api';
import { Search, SlidersHorizontal, Plus, FlaskConical, MapPin, Calendar, Trash2, Pencil, Eye, AlertTriangle, X, Beaker, Droplets, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { fmtDate, daysUntil, dangerColor, stockStatus } from '../utils/helpers';

const GHS = {
  GHS02: '🔥', GHS03: '💨', GHS05: '🧪', GHS06: '☠️', GHS07: '⚠️', GHS08: '☣️', GHS09: '🌿'
};

export default function Produits() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [famille, setFamille] = useState('');
  const [familles, setFamilles] = useState([]);
  const [danger, setDanger] = useState('');
  const [dangers, setDangers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [detail, setDetail] = useState(null);
  const [form, setForm] = useState(initialForm());

  function initialForm() {
    return {
      nom: '', formule: '', cas: '', famille: '', quantite: 1, unite: 'L',
      seuil_alerte: 5, emplacement: '', fournisseur: '', date_peremption: '',
      date_reception: new Date().toISOString().slice(0, 10), classe_danger: '', pictogrammes: [], lot: '', prix_unitaire: 0, notes: ''
    };
  }

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/produits', { params: { search, famille: famille || undefined, danger: danger || undefined, limit: 100 } });
      setRows(data.rows); setTotal(data.total);
    } catch (e) { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  };
  const fetchMeta = async () => {
    try { const { data } = await api.get('/produits/meta/familles'); setFamilles(data.familles); setDangers(data.dangers); } catch {}
  };

  useEffect(() => { fetchMeta(); }, []);
  useEffect(() => { const t = setTimeout(fetch, 300); return () => clearTimeout(t); }, [search, famille, danger]);

  const openCreate = () => { setEditItem(null); setForm(initialForm()); setShowModal(true); };
  const openEdit = (p) => { setEditItem(p); setForm({ ...p, pictogrammes: p.pictogrammes || [] }); setShowModal(true); };

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) await api.put(`/produits/${editItem.id}`, form);
      else await api.post('/produits', form);
      toast.success(editItem ? 'Produit mis à jour' : 'Produit créé');
      setShowModal(false); fetch(); fetchMeta();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  const remove = async (id) => {
    if (!confirm('Supprimer ce produit ?')) return;
    try { await api.delete(`/produits/${id}`); toast.success('Supprimé'); fetch(); } catch { toast.error('Erreur suppression'); }
  };

  const viewDetail = async (id) => {
    try { const { data } = await api.get(`/produits/${id}`); setDetail(data); } catch {}
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[26px] font-extrabold flex items-center gap-2"><FlaskConical className="text-teal-600" /> Inventaire chimique</h1>
          <p className="text-sm text-slate-500">{total} références • Recherche instantanée, filtres GHS et alertes auto.</p>
        </div>
        <button onClick={openCreate} className="px-5 py-2.5 rounded-full bg-slate-900 text-white font-semibold flex items-center gap-2 hover:bg-black"><Plus size={16} /> Nouveau produit</button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-soft flex flex-col lg:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2 bg-slate-100 rounded-full px-4 py-2 border">
          <Search size={16} className="text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Nom, formule, CAS, fournisseur, emplacement…" className="bg-transparent outline-none text-sm w-full" />
          {search && <button onClick={() => setSearch('')} className="p-1 rounded-full bg-white border"><X size={14} /></button>}
        </div>
        <div className="flex gap-2 flex-wrap">
          <select value={famille} onChange={e => setFamille(e.target.value)} className="px-3 py-2.5 rounded-full border bg-white text-sm">
            <option value="">Toutes familles</option>
            {familles.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
          <select value={danger} onChange={e => setDanger(e.target.value)} className="px-3 py-2.5 rounded-full border bg-white text-sm">
            <option value="">Toutes classes</option>
            {dangers.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <button onClick={fetch} className="px-4 py-2.5 rounded-full bg-white border font-medium flex items-center gap-2 text-sm"><SlidersHorizontal size={16} /> Filtrer</button>
        </div>
      </div>

      {/* Grid */}
      {loading ? <div className="text-center py-12 text-slate-500">Chargement…</div> : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {rows.map(p => {
            const st = stockStatus(p.quantite, p.seuil_alerte);
            const d = daysUntil(p.date_peremption);
            return (
              <div key={p.id} className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden flex flex-col hover:shadow-lg transition">
                <div className="h-1.5 w-full" style={{ background: st.dot === 'bg-red-600' ? '#dc2626' : st.dot === 'bg-amber-500' ? '#f59e0b' : st.dot === 'bg-blue-500' ? '#3b82f6' : '#10b981' }} />
                <div className="p-4 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-bold leading-tight line-clamp-2">{p.nom}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-2 mt-1"><Beaker size={12} /> {p.formule || '—'} • CAS {p.cas || '—'} • <span className="px-2 py-0.5 rounded-full bg-slate-100 border text-[10px] font-semibold">{p.famille || 'Autre'}</span></div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${st.cls}`}>{st.label}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <div className="bg-slate-50 border rounded-xl p-2.5">
                      <div className="text-[11px] font-semibold tracking-wide uppercase text-slate-500">Stock</div>
                      <div className="text-lg font-extrabold flex items-baseline gap-1">{p.quantite} <span className="text-xs font-semibold text-slate-500">{p.unite}</span></div>
                      <div className="text-xs text-slate-500">Seuil {p.seuil_alerte} {p.unite}</div>
                    </div>
                    <div className="bg-white border rounded-xl p-2.5">
                      <div className="text-[11px] font-semibold tracking-wide uppercase text-slate-500 flex items-center gap-1"><MapPin size={10} /> Emplacement</div>
                      <div className="text-sm font-medium truncate">{p.emplacement || '—'}</div>
                      <div className="text-xs text-slate-500 truncate">{p.fournisseur || ''}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${dangerColor(p.classe_danger)}`}>{p.classe_danger || 'Non classé'}</span>
                    {p.pictogrammes?.slice(0, 4).map(g => <span key={g} title={g} className="w-7 h-7 rounded-lg bg-white border flex items-center justify-center text-sm">{GHS[g] || g}</span>)}
                  </div>

                  <div className="flex items-center gap-2 mt-3 text-xs">
                    <span className={`flex items-center gap-1 px-2 py-1 rounded-full border ${d !== null && d <= 30 && d >= 0 ? 'bg-amber-100 border-amber-200 text-amber-800' : d !== null && d < 0 ? 'bg-red-100 border-red-200 text-red-800' : 'bg-slate-100'}`}><Calendar size={12} /> Péremption: {fmtDate(p.date_peremption)} {d !== null ? `(${d < 0 ? `${Math.abs(d)}j dépassés` : `${d}j restants`})` : ''}</span>
                  </div>

                  {p.lot && <div className="text-xs text-slate-500 mt-2">Lot: <span className="font-mono font-semibold">{p.lot}</span> • {p.prix_unitaire} DT/{p.unite}</div>}
                </div>

                <div className="p-3 bg-slate-50 border-t flex items-center gap-2">
                  <button onClick={() => viewDetail(p.id)} className="flex-1 py-2 rounded-full bg-white border font-medium text-sm flex items-center justify-center gap-1"><Eye size={14} /> Détails</button>
                  <button onClick={() => openEdit(p)} className="p-2 rounded-full bg-white border hover:bg-slate-100"><Pencil size={14} /></button>
                  <button onClick={() => remove(p.id)} className="p-2 rounded-full bg-white border hover:bg-red-50 text-red-600"><Trash2 size={14} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {rows.length === 0 && !loading && <div className="bg-white rounded-2xl border p-8 text-center text-slate-500">Aucun produit ne correspond à votre recherche.</div>}

      {/* Create/Edit modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/40 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <form onSubmit={submit} className="w-full max-w-[560px] bg-white h-full overflow-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg flex items-center gap-2"><Droplets className="text-teal-600" /> {editItem ? 'Modifier le produit' : 'Nouveau produit'}</h2>
              <button type="button" onClick={() => setShowModal(false)} className="p-2 rounded-full hover:bg-slate-100"><X size={18} /></button>
            </div>

            <div className="grid gap-3 mt-4">
              <div><label className="text-xs font-semibold uppercase text-slate-600">Nom *</label><input value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required className="mt-1 w-full px-3 py-2.5 rounded-xl border outline-none focus:ring-2 focus:ring-teal-500 text-sm" placeholder="Ex: Acide chlorhydrique 37%" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-semibold uppercase text-slate-600">Formule</label><input value={form.formule} onChange={e => setForm({ ...form, formule: e.target.value })} className="mt-1 w-full px-3 py-2.5 rounded-xl border text-sm" placeholder="HCl" /></div>
                <div><label className="text-xs font-semibold uppercase text-slate-600">CAS</label><input value={form.cas} onChange={e => setForm({ ...form, cas: e.target.value })} className="mt-1 w-full px-3 py-2.5 rounded-xl border text-sm" placeholder="7647-01-0" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-semibold uppercase text-slate-600">Famille</label><input value={form.famille} onChange={e => setForm({ ...form, famille: e.target.value })} className="mt-1 w-full px-3 py-2.5 rounded-xl border text-sm" placeholder="Acides" list="familles" /><datalist id="familles">{familles.map(f => <option key={f} value={f} />)}</datalist></div>
                <div><label className="text-xs font-semibold uppercase text-slate-600">Classe danger</label>
                  <select value={form.classe_danger} onChange={e => setForm({ ...form, classe_danger: e.target.value })} className="mt-1 w-full px-3 py-2.5 rounded-xl border bg-white text-sm">
                    <option value="">Non classé</option>
                    <option>Corrosif</option><option>Inflammable</option><option>Toxique</option><option>Oxydant</option><option>Toxique / Inflammable</option><option>Oxydant / Corrosif</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="text-xs font-semibold uppercase text-slate-600">Quantité *</label><input type="number" step="0.01" value={form.quantite} onChange={e => setForm({ ...form, quantite: e.target.value })} required className="mt-1 w-full px-3 py-2.5 rounded-xl border text-sm" /></div>
                <div><label className="text-xs font-semibold uppercase text-slate-600">Unité</label><select value={form.unite} onChange={e => setForm({ ...form, unite: e.target.value })} className="mt-1 w-full px-3 py-2.5 rounded-xl border bg-white text-sm"><option>L</option><option>kg</option><option>g</option><option>mL</option><option>pcs</option></select></div>
                <div><label className="text-xs font-semibold uppercase text-slate-600">Seuil alerte</label><input type="number" step="0.1" value={form.seuil_alerte} onChange={e => setForm({ ...form, seuil_alerte: e.target.value })} className="mt-1 w-full px-3 py-2.5 rounded-xl border text-sm" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-semibold uppercase text-slate-600">Emplacement</label><input value={form.emplacement} onChange={e => setForm({ ...form, emplacement: e.target.value })} className="mt-1 w-full px-3 py-2.5 rounded-xl border text-sm" placeholder="Armoire A1" /></div>
                <div><label className="text-xs font-semibold uppercase text-slate-600">Fournisseur</label><input value={form.fournisseur} onChange={e => setForm({ ...form, fournisseur: e.target.value })} className="mt-1 w-full px-3 py-2.5 rounded-xl border text-sm" placeholder="Sigma-Aldrich" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-semibold uppercase text-slate-600">Péremption</label><input type="date" value={form.date_peremption} onChange={e => setForm({ ...form, date_peremption: e.target.value })} className="mt-1 w-full px-3 py-2.5 rounded-xl border text-sm" /></div>
                <div><label className="text-xs font-semibold uppercase text-slate-600">Réception</label><input type="date" value={form.date_reception} onChange={e => setForm({ ...form, date_reception: e.target.value })} className="mt-1 w-full px-3 py-2.5 rounded-xl border text-sm" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-semibold uppercase text-slate-600">Lot</label><input value={form.lot} onChange={e => setForm({ ...form, lot: e.target.value })} className="mt-1 w-full px-3 py-2.5 rounded-xl border text-sm" /></div>
                <div><label className="text-xs font-semibold uppercase text-slate-600">Prix unitaire (DT)</label><input type="number" step="0.01" value={form.prix_unitaire} onChange={e => setForm({ ...form, prix_unitaire: e.target.value })} className="mt-1 w-full px-3 py-2.5 rounded-xl border text-sm" /></div>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-slate-600">Pictogrammes GHS</label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {['GHS02', 'GHS03', 'GHS05', 'GHS06', 'GHS07', 'GHS08', 'GHS09'].map(g => (
                    <label key={g} className={`px-3 py-1.5 rounded-full border text-xs font-bold cursor-pointer ${form.pictogrammes.includes(g) ? 'bg-teal-600 text-white border-teal-600' : 'bg-white hover:bg-slate-50'}`}>
                      <input type="checkbox" className="hidden" checked={form.pictogrammes.includes(g)} onChange={e => setForm({ ...form, pictogrammes: e.target.checked ? [...form.pictogrammes, g] : form.pictogrammes.filter(x => x !== g) })} /> {GHS[g]} {g}
                    </label>
                  ))}
                </div>
              </div>
              <div><label className="text-xs font-semibold uppercase text-slate-600">Notes / consignes</label><textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} className="mt-1 w-full px-3 py-2.5 rounded-xl border text-sm" placeholder="Manipuler sous hotte, porter EPI…" /></div>

              <button className="mt-2 w-full py-3 rounded-full bg-slate-900 text-white font-semibold flex items-center justify-center gap-2">{editItem ? 'Enregistrer' : 'Créer le produit'} <ArrowRight size={16} /></button>
            </div>
          </form>
        </div>
      )}

      {/* Detail drawer */}
      {detail && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/40 backdrop-blur-sm" onClick={() => setDetail(null)} />
          <div className="w-full max-w-[640px] bg-white h-full overflow-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
              <div>
                <div className="font-bold">{detail.nom}</div>
                <div className="text-xs text-slate-500">{detail.formule} • {detail.cas} • {detail.fournisseur}</div>
              </div>
              <button onClick={() => setDetail(null)} className="p-2 rounded-full hover:bg-slate-100"><X size={18} /></button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-50 border rounded-xl p-3"><div className="text-xs uppercase font-semibold text-slate-500">Stock</div><div className="text-xl font-extrabold">{detail.quantite} {detail.unite}</div></div>
                <div className="bg-white border rounded-xl p-3"><div className="text-xs uppercase font-semibold text-slate-500">Emplacement</div><div className="font-medium">{detail.emplacement}</div></div>
                <div className="bg-white border rounded-xl p-3"><div className="text-xs uppercase font-semibold text-slate-500">Lot</div><div className="font-mono text-sm">{detail.lot}</div></div>
              </div>

              {detail.classe_danger && <div className={`inline-flex px-3 py-1.5 rounded-full border font-semibold text-sm ${dangerColor(detail.classe_danger)}`}>{detail.classe_danger}</div>}
              <div className="flex gap-2 flex-wrap">{detail.pictogrammes?.map(g => <span key={g} className="px-3 py-1 rounded-full border bg-white text-xs font-bold">{GHS[g] || ''} {g}</span>)}</div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-50 border rounded-xl p-3"><div className="text-xs text-slate-500">Péremption</div><div className="font-semibold">{fmtDate(detail.date_peremption)}</div></div>
                <div className="bg-slate-50 border rounded-xl p-3"><div className="text-xs text-slate-500">Réception</div><div className="font-semibold">{fmtDate(detail.date_reception)}</div></div>
              </div>

              {detail.notes && <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm"><div className="font-semibold flex items-center gap-2"><AlertTriangle size={14} /> Consignes</div><div className="mt-1">{detail.notes}</div></div>}

              <div className="bg-white border rounded-xl p-3">
                <h3 className="font-semibold">Mouvements récents</h3>
                <div className="mt-2 space-y-2">
                  {detail.mouvements?.length ? detail.mouvements.map(m => (
                    <div key={m.id} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border text-sm">
                      <div><span className={`px-2 py-0.5 rounded-full text-xs font-bold ${m.type === 'entree' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{m.type}</span> {m.quantite} {detail.unite} • {m.motif}</div>
                      <div className="text-xs text-slate-500">{fmtDate(m.created_at)}</div>
                    </div>
                  )) : <div className="text-sm text-slate-500">Aucun mouvement.</div>}
                </div>
              </div>

              <MouvementForm produit={detail} onDone={(newQty) => { setDetail({ ...detail, quantite: newQty }); fetch(); }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MouvementForm({ produit, onDone }) {
  const [type, setType] = useState('sortie');
  const [quantite, setQuantite] = useState(1);
  const [motif, setMotif] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/produits/${produit.id}/mouvement`, { type, quantite: Number(quantite), motif });
      toast.success(`${type === 'entree' ? 'Entrée' : 'Sortie'} enregistrée`);
      onDone(data.newQuantite); setMotif(''); setQuantite(1);
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  return (
    <form onSubmit={submit} className="bg-slate-900 rounded-2xl p-4 text-white">
      <div className="font-semibold flex items-center gap-2"><Beaker size={16} /> Mouvement de stock</div>
      <div className="grid grid-cols-3 gap-2 mt-3">
        <select value={type} onChange={e => setType(e.target.value)} className="px-3 py-2.5 rounded-xl bg-white text-slate-900 text-sm">
          <option value="sortie">Sortie</option>
          <option value="entree">Entrée</option>
        </select>
        <input type="number" step="0.01" min="0.01" value={quantite} onChange={e => setQuantite(e.target.value)} className="px-3 py-2.5 rounded-xl text-slate-900 text-sm" />
        <button className="px-4 py-2.5 rounded-full bg-teal-500 text-white font-semibold text-sm">Valider</button>
      </div>
      <input value={motif} onChange={e => setMotif(e.target.value)} placeholder="Motif : TP, réappro, casse…" className="mt-2 w-full px-3 py-2.5 rounded-xl text-slate-900 text-sm" />
    </form>
  );
}
