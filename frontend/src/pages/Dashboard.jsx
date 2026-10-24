import { useEffect, useState } from 'react';
import api from '../services/api';
import { FlaskConical, AlertTriangle, Package, Wallet, TrendingUp, ArrowUpRight, Clock, ChevronRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#0d9488', '#06b6d4', '#f59e0b', '#6366f1', '#ec4899', '#84cc16', '#f43f5e'];

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/dashboard').then(r => setData(r.data)).catch(() => {});
  }, []);

  if (!data) return <div className="p-8 text-center text-slate-500">Chargement du tableau de bord…</div>;

  const k = data.kpis;

  return (
    <div className="space-y-6">
      {/* header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[28px] font-extrabold leading-none">Tableau de bord</h1>
          <p className="text-sm text-slate-500 mt-1">Vue d’ensemble de votre stock chimique — mise à jour en temps réel.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-medium flex items-center gap-2"><Clock size={14} /> Dernière sync: à l’instant</span>
          <a href="/produits" className="px-4 py-2 rounded-full bg-slate-900 text-white text-sm font-medium">Gérer l’inventaire →</a>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Produits référencés', value: k.totalProduits, sub: 'Références actives', icon: FlaskConical, color: 'from-teal-600 to-cyan-600' },
          { label: 'Quantité totale', value: `${k.totalQuantite}`, sub: 'Toutes unités confondues', icon: Package, color: 'from-violet-600 to-indigo-600' },
          { label: 'Valeur du stock', value: `${k.valeurStock.toLocaleString('fr-TN')} DT`, sub: 'Estimation', icon: Wallet, color: 'from-amber-500 to-orange-600' },
          { label: 'Alertes', value: k.alertStock + k.alertPeremption, sub: `${k.alertStock} stock bas • ${k.alertPeremption} péremptions`, icon: AlertTriangle, color: 'from-red-600 to-rose-600' },
        ].map(card => (
          <div key={card.label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-soft">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white`}><card.icon size={18} /></div>
            <div className="text-xs font-semibold tracking-wide uppercase text-slate-500 mt-3">{card.label}</div>
            <div className="text-2xl font-extrabold mt-1">{card.value}</div>
            <div className="text-xs text-slate-500 mt-1">{card.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Evolution */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold flex items-center gap-2"><TrendingUp size={16} className="text-teal-600" /> Entrées / Sorties</h3>
            <span className="text-xs bg-slate-100 border px-3 py-1 rounded-full">6 derniers mois</span>
          </div>
          <div className="h-[220px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.evolution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="mois" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="entrees" fill="#0d9488" radius={[8, 8, 0, 0]} name="Entrées" />
                <Bar dataKey="sorties" fill="#f59e0b" radius={[8, 8, 0, 0]} name="Sorties" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-2 mt-3 text-xs">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-teal-600" /> Entrées</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-amber-500" /> Sorties</span>
          </div>
        </div>

        {/* Repartition */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-soft">
          <h3 className="font-semibold">Répartition par famille</h3>
          <div className="h-[180px] mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.repartitionFamille} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                  {data.repartitionFamille.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {data.repartitionFamille.map((r, i) => (
              <div key={r.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />{r.name}</span>
                <span className="font-semibold">{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Top conso */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-soft">
          <h3 className="font-semibold">Stocks les plus élevés</h3>
          <div className="mt-4 space-y-3">
            {data.topConsommation.map(p => (
              <div key={p.nom} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border">
                <div>
                  <div className="font-semibold text-sm">{p.nom}</div>
                  <div className="text-xs text-slate-500">{p.quantite} {p.unite}</div>
                </div>
                <ArrowUpRight size={16} className="text-slate-400" />
              </div>
            ))}
          </div>
        </div>

        {/* Derniers mouvements */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Derniers mouvements</h3>
            <a href="/mouvements" className="text-xs font-semibold text-teal-700 flex items-center gap-1">Voir tout <ChevronRight size={14} /></a>
          </div>
          <div className="mt-4 space-y-2">
            {data.derniersMouvements.length === 0 && <div className="text-sm text-slate-500">Aucun mouvement récent.</div>}
            {data.derniersMouvements.map(m => (
              <div key={m.id} className="flex items-center gap-3 p-3 rounded-xl border hover:bg-slate-50">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold ${m.type === 'entree' ? 'bg-emerald-600' : 'bg-amber-600'}`}>{m.type === 'entree' ? '+' : '-'}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{m.motif || 'Mouvement'} • <span className="text-slate-500">{m.quantite} unités</span></div>
                  <div className="text-xs text-slate-500">{new Date(m.created_at).toLocaleString('fr-TN')} • {m.utilisateur}</div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${m.type === 'entree' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{m.type}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
