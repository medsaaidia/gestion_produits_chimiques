import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Beaker, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ nom: '', email: '', password: '', role: 'technicien' });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Compte créé avec succès');
      nav('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur création');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-slate-50 p-6">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-soft p-8">
        <div className="flex items-center gap-3 justify-center">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center text-white"><Beaker size={20} /></div>
          <div className="font-display font-extrabold">CHIMICA</div>
        </div>
        <h1 className="text-center font-display font-bold text-xl mt-4">Créer un compte</h1>
        <p className="text-center text-sm text-slate-500 mt-1">Rejoignez votre laboratoire</p>

        <form onSubmit={submit} className="mt-6 space-y-3">
          <input placeholder="Nom complet" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500 text-sm" required />
          <input placeholder="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500 text-sm" required />
          <input placeholder="Mot de passe (6+ caractères)" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500 text-sm" required />
          <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm">
            <option value="technicien">Technicien</option>
            <option value="admin">Administrateur</option>
            <option value="magasinier">Magasinier</option>
          </select>
          <button disabled={loading} className="w-full py-3 rounded-full bg-slate-900 text-white font-semibold flex items-center justify-center gap-2">
            {loading ? 'Création…' : <>Créer mon compte <ArrowRight size={16} /></>}
          </button>
        </form>
        <p className="text-center text-sm text-slate-500 mt-4">Déjà inscrit ? <Link to="/login" className="font-semibold text-slate-900 underline">Se connecter</Link></p>
      </div>
    </div>
  );
}
