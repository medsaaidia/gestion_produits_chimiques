import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Beaker, FlaskConical, ShieldCheck, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('admin@chimica.tn');
  const [password, setPassword] = useState('admin123');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Connexion réussie — Bienvenue !');
      nav('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Échec de connexion');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left - form */}
      <div className="flex flex-col px-6 lg:px-12 py-8 bg-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center text-white"><Beaker size={20} /></div>
          <div><div className="font-display font-extrabold">CHIMICA</div><div className="text-xs tracking-widest font-semibold text-teal-700 -mt-1">LAB MANAGER</div></div>
          <span className="ml-2 hidden sm:inline px-2.5 py-1 rounded-full bg-slate-900 text-white text-xs font-semibold">Gestion des produits chimiques</span>
        </div>

        <div className="max-w-[440px] w-full mx-auto flex-1 flex flex-col justify-center py-10">
          <h1 className="font-display text-[30px] font-extrabold leading-tight">Bon retour,<br />connectez-vous</h1>
          <p className="text-slate-500 mt-2 text-sm">Accédez à l’inventaire, aux alertes et aux FDS de votre laboratoire.</p>

          <div className="mt-6 grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-slate-200 p-3 bg-slate-50">
              <div className="text-xs font-semibold text-slate-600">Compte démo Admin</div>
              <div className="text-xs font-mono mt-1">admin@chimica.tn / admin123</div>
            </div>
            <div className="rounded-xl border border-teal-200 p-3 bg-teal-50">
              <div className="text-xs font-semibold text-teal-800">Compte Technicien</div>
              <div className="text-xs font-mono mt-1">fatma@chimica.tn / admin123</div>
            </div>
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-semibold tracking-wide uppercase text-slate-600">Email professionnel</label>
              <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="nom@laboratoire.tn" className="mt-1 w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-teal-500 outline-none text-sm" required />
            </div>
            <div>
              <label className="text-xs font-semibold tracking-wide uppercase text-slate-600">Mot de passe</label>
              <div className="mt-1 relative">
                <input value={password} onChange={e => setPassword(e.target.value)} type={show ? 'text' : 'password'} placeholder="••••••••" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-teal-500 outline-none text-sm pr-12" required />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-slate-100">
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button disabled={loading} className="w-full py-3 rounded-full bg-slate-900 text-white font-semibold hover:bg-black transition flex items-center justify-center gap-2 disabled:opacity-60">
              {loading ? 'Connexion…' : <>Se connecter <ArrowRight size={16} /></>}
            </button>

            <p className="text-center text-sm text-slate-500">Pas encore de compte ? <Link to="/register" className="font-semibold text-slate-900 underline">Créer un compte</Link></p>
          </form>

          <div className="mt-8 flex items-center gap-3 text-xs text-slate-500">
            <ShieldCheck size={16} className="text-teal-600" /> Conforme aux bonnes pratiques HSE & traçabilité FDS.
          </div>
        </div>

        <div className="text-xs text-slate-400 text-center">© 2026 Chimica • Sousse, Tunisie • Conforme ISO 45001</div>
      </div>

      {/* Right - hero */}
      <div className="hidden lg:flex relative overflow-hidden bg-gradient-to-br from-slate-900 via-teal-900 to-cyan-800 p-8">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <div className="relative w-full flex flex-col">
          <div className="flex-1 grid place-items-center">
            <div className="w-full max-w-[520px]">
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-[24px] p-6 text-white">
                <div className="flex items-center gap-2 text-sm font-semibold"><FlaskConical size={16} /> Inventaire temps réel</div>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {[
                    { k: 'Produits', v: '8', sub: '+2 ce mois' },
                    { k: 'Alertes', v: '3', sub: 'À traiter' },
                    { k: 'Valeur stock', v: '1 842 DT', sub: 'Total' },
                  ].map(c => (
                    <div key={c.k} className="bg-white text-slate-900 rounded-2xl p-3">
                      <div className="text-xs text-slate-500">{c.k}</div>
                      <div className="text-xl font-extrabold">{c.v}</div>
                      <div className="text-xs text-teal-700 font-semibold">{c.sub}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 bg-white rounded-2xl p-3 text-slate-900">
                  <div className="text-xs font-semibold text-slate-500">Dernière entrée</div>
                  <div className="flex items-center justify-between mt-1">
                    <div><div className="font-bold">Acide sulfurique 98%</div><div className="text-xs text-slate-500">H₂SO₄ • Lot L-240210 • A1-É2</div></div>
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">+5 L</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 text-white">
                <h2 className="font-display text-3xl font-extrabold leading-tight">La rigueur du labo,<br />dans une interface claire.</h2>
                <p className="text-white/80 mt-3 text-sm">Suivi des stocks, péremptions, pictogrammes GHS, mouvements et FDS — tout au même endroit. Pensé pour les laboratoires universitaires et industriels tunisiens.</p>
                <div className="mt-4 flex gap-2 text-xs">
                  <span className="px-3 py-1.5 rounded-full bg-white text-slate-900 font-semibold">Traçabilité totale</span>
                  <span className="px-3 py-1.5 rounded-full bg-white/20 border border-white/30 font-semibold">GHS / FDS</span>
                  <span className="px-3 py-1.5 rounded-full bg-white/20 border border-white/30 font-semibold">Alertes auto</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
