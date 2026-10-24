export default function Parametres() {
  return (
    <div className="space-y-6">
      <h1 className="font-display text-[26px] font-extrabold">Paramètres</h1>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border p-5 shadow-soft">
          <h3 className="font-semibold">Laboratoire</h3>
          <div className="mt-3 space-y-3 text-sm">
            <div><label className="text-xs font-semibold uppercase text-slate-500">Nom du laboratoire</label><input defaultValue="Laboratoire de Chimie - Faculté des Sciences de Sousse" className="mt-1 w-full px-3 py-2.5 rounded-xl border" /></div>
            <div><label className="text-xs font-semibold uppercase text-slate-500">Responsable HSE</label><input defaultValue="Dr. Mohamed Saaidia — hse@chimica.tn" className="mt-1 w-full px-3 py-2.5 rounded-xl border" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs font-semibold uppercase text-slate-500">Ville</label><input defaultValue="Sousse, Tunisie" className="mt-1 w-full px-3 py-2.5 rounded-xl border" /></div>
              <div><label className="text-xs font-semibold uppercase text-slate-500">Téléphone</label><input defaultValue="+216 73 000 000" className="mt-1 w-full px-3 py-2.5 rounded-xl border" /></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border p-5 shadow-soft">
          <h3 className="font-semibold">Préférences</h3>
          <div className="mt-3 space-y-3 text-sm">
            <label className="flex items-center justify-between p-3 rounded-xl border bg-slate-50"><span>Alertes stock bas par email</span><input type="checkbox" defaultChecked /></label>
            <label className="flex items-center justify-between p-3 rounded-xl border bg-slate-50"><span>Alerte péremption (30j)</span><input type="checkbox" defaultChecked /></label>
            <label className="flex items-center justify-between p-3 rounded-xl border bg-slate-50"><span>Mode sombre</span><input type="checkbox" /></label>
            <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 text-xs text-teal-800">Données stockées localement en <b>data.json</b> si PostgreSQL n’est pas configuré. Ajoutez <b>DATABASE_URL</b> dans <b>backend/.env</b> pour passer en Postgres.</div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 rounded-2xl p-5 text-white flex flex-wrap items-center justify-between gap-3">
        <div><div className="font-semibold">Besoin d’export ?</div><div className="text-sm text-white/70">Export CSV / PDF de l’inventaire bientôt disponible.</div></div>
        <button className="px-5 py-2.5 rounded-full bg-white text-slate-900 font-semibold">Exporter l’inventaire (CSV)</button>
      </div>
    </div>
  );
}
