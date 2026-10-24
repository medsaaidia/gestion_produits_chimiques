import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FlaskConical, ArrowLeftRight, Users, Settings, LogOut, Bell, Search, Beaker, ShieldAlert, Menu, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [alerts, setAlerts] = useState({ lowStock: [], expiringSoon: [], expired: [] });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    api.get('/produits/alerts').then(r => setAlerts(r.data)).catch(() => {});
  }, []);

  const totalAlerts = (alerts.lowStock?.length || 0) + (alerts.expiringSoon?.length || 0) + (alerts.expired?.length || 0);

  const links = [
    { to: '/', icon: LayoutDashboard, label: 'Tableau de bord' },
    { to: '/produits', icon: FlaskConical, label: 'Inventaire' },
    { to: '/mouvements', icon: ArrowLeftRight, label: 'Mouvements' },
    { to: '/equipe', icon: Users, label: 'Équipe' },
  ];

  const handleLogout = () => { logout(); nav('/login'); };

  const NavItem = ({ to, icon: Icon, label, badge }) => (
    <NavLink to={to} onClick={() => setMobileOpen(false)}
      className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${isActive ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-soft'}`}>
      <Icon size={18} />
      {label}
      {badge ? <span className="ml-auto bg-amber-500 text-white text-xs px-2 py-0.5 rounded-full">{badge}</span> : null}
    </NavLink>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Topbar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-6 h-[64px] flex items-center gap-4">
          <button className="lg:hidden p-2 rounded-xl hover:bg-slate-100" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center text-white shadow-glow">
              <Beaker size={18} />
            </div>
            <div>
              <div className="font-display font-bold leading-none text-[15px]">CHIMICA</div>
              <div className="text-[11px] tracking-widest font-semibold text-teal-700 -mt-0.5">LAB MANAGER</div>
            </div>
            <span className="hidden sm:inline-flex ml-2 px-2 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200 text-xs font-semibold">v2.0 • Sousse</span>
          </div>

          <div className="hidden md:flex items-center gap-2 ml-6 flex-1 max-w-xl">
            <div className="flex-1 flex items-center gap-2 bg-slate-100 rounded-full px-4 py-2 border border-slate-200">
              <Search size={16} className="text-slate-500" />
              <input placeholder="Rechercher un produit, CAS, emplacement…" className="bg-transparent outline-none text-sm w-full placeholder:text-slate-500" />
              <span className="hidden lg:inline text-xs bg-white border px-2 py-1 rounded-full">⌘ K</span>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button className="relative p-2.5 rounded-full bg-white border border-slate-200 hover:shadow-soft">
              <Bell size={18} />
              {totalAlerts > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-xs rounded-full flex items-center justify-center font-bold">{totalAlerts}</span>}
            </button>
            <div className="hidden sm:flex items-center gap-3 pl-3 ml-1 border-l">
              <div className="text-right leading-tight">
                <div className="text-sm font-semibold">{user?.nom || 'Invité'}</div>
                <div className="text-xs text-slate-500">{user?.role || 'visiteur'} • {user?.email || ''}</div>
              </div>
              <img src={`https://i.pravatar.cc/100?u=${user?.email || 'guest'}`} alt="avatar" className="w-9 h-9 rounded-full border-2 border-white shadow" />
            </div>
            <button onClick={handleLogout} className="hidden lg:inline-flex items-center gap-2 px-3 py-2 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-black">
              <LogOut size={16} /> Déconnexion
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-6 flex gap-6">
        {/* Sidebar */}
        <aside className={`${mobileOpen ? 'flex' : 'hidden'} lg:flex flex-col w-[260px] shrink-0 gap-4 sticky top-[76px] h-[calc(100vh-88px)]`}>
          <nav className="bg-white rounded-2xl border border-slate-200 p-3 shadow-soft space-y-1">
            {links.map(l => <NavItem key={l.to} {...l} />)}
            <div className="pt-3 mt-2 border-t">
              <NavItem to="/parametres" icon={Settings} label="Paramètres" />
            </div>
          </nav>

          {/* Alert card */}
          <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-4 text-white shadow-lg">
            <div className="flex items-center gap-2 font-semibold"><ShieldAlert size={18} /> Alertes actives</div>
            <p className="text-sm text-white/90 mt-1">Produits en stock critique ou proches de péremption.</p>
            <div className="grid grid-cols-3 gap-2 mt-3">
              <div className="bg-white/20 rounded-xl p-2 text-center backdrop-blur">
                <div className="text-xl font-bold">{alerts.lowStock?.length || 0}</div>
                <div className="text-xs opacity-90">Stock bas</div>
              </div>
              <div className="bg-white/20 rounded-xl p-2 text-center">
                <div className="text-xl font-bold">{alerts.expiringSoon?.length || 0}</div>
                <div className="text-xs opacity-90">≤30j</div>
              </div>
              <div className="bg-white rounded-xl p-2 text-center text-orange-600">
                <div className="text-xl font-bold">{alerts.expired?.length || 0}</div>
                <div className="text-xs font-semibold">Périmés</div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 rounded-2xl p-4 text-white">
            <div className="text-sm font-semibold">Besoin d’aide ?</div>
            <p className="text-xs text-white/70 mt-1">Consultez la FDS ou contactez le responsable HSE.</p>
            <a href="mailto:hse@chimica.tn" className="mt-3 inline-flex text-xs bg-white text-slate-900 px-3 py-1.5 rounded-full font-semibold">Contacter HSE →</a>
          </div>

          <button onClick={handleLogout} className="lg:hidden flex items-center justify-center gap-2 py-3 rounded-xl bg-white border font-medium">
            <LogOut size={16} /> Déconnexion
          </button>
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
