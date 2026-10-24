import { useEffect, useState } from 'react';
import api from '../services/api';
import { Users, Shield, Beaker } from 'lucide-react';

export default function Equipe() {
  const [users, setUsers] = useState([]);
  useEffect(() => { api.get('/users').then(r => setUsers(r.data)).catch(() => {}); }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[26px] font-extrabold flex items-center gap-2"><Users className="text-teal-600" /> Équipe laboratoire</h1>
        <p className="text-sm text-slate-500">Gestion des accès et rôles.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map(u => (
          <div key={u.id} className="bg-white rounded-2xl border p-4 shadow-soft">
            <div className="flex items-center gap-3">
              <img src={`https://i.pravatar.cc/100?u=${u.email}`} alt="" className="w-10 h-10 rounded-full" />
              <div>
                <div className="font-semibold text-sm">{u.nom}</div>
                <div className="text-xs text-slate-500">{u.email}</div>
              </div>
              <span className={`ml-auto px-2.5 py-1 rounded-full text-xs font-bold border ${u.role === 'admin' ? 'bg-violet-100 text-violet-800 border-violet-200' : u.role === 'magasinier' ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-teal-100 text-teal-800 border-teal-200'}`}>{u.role}</span>
            </div>
            <div className="mt-3 flex gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-slate-100 border flex items-center gap-1"><Shield size={12} /> Accès inventaire</span>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 border flex items-center gap-1"><Beaker size={12} /> Mouvements</span>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-white">
        <h3 className="font-semibold">Rôles & permissions</h3>
        <div className="grid md:grid-cols-3 gap-3 mt-3 text-sm">
          <div className="bg-white/10 rounded-xl p-3 border border-white/20"><div className="font-bold">Admin</div><div className="text-white/70 text-xs">Tous droits, gestion équipe, suppression</div></div>
          <div className="bg-white/10 rounded-xl p-3 border border-white/20"><div className="font-bold">Technicien</div><div className="text-white/70 text-xs">Création, mouvements, consultation FDS</div></div>
          <div className="bg-white/10 rounded-xl p-3 border border-white/20"><div className="font-bold">Magasinier</div><div className="text-white/70 text-xs">Entrées/sorties uniquement</div></div>
        </div>
      </div>
    </div>
  );
}
