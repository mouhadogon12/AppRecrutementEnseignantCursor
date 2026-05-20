import { ROLE_LABELS } from '../constants';

function KpiCard({ label, value, hint }) {
  return (
    <div className="kpi-card">
      <span className="kpi-label">{label}</span>
      <strong className="kpi-value">{value}</strong>
      {hint && <span className="kpi-hint">{hint}</span>}
    </div>
  );
}

export default function DashboardWelcome({ user, applications, campaigns, stats }) {
  const role = user?.role;
  const openCampaigns = campaigns.filter((c) => c.status === 'open').length;
  const myApps = applications.length;
  const preselected = applications.filter((a) => a.status === 'preselected').length;
  const toReview = applications.filter((a) => ['submitted', 'complete'].includes(a.status)).length;

  const copy = {
    candidat: {
      title: `Bienvenue, ${user?.name?.split(' ')[0] ?? ''}`,
      lead: 'Deposez votre dossier, ajoutez vos justificatifs PDF et suivez l avancement de votre candidature en temps reel.',
    },
    enseignant: {
      title: `Bonjour, ${user?.name?.split(' ')[0] ?? ''}`,
      lead: 'Consultez les dossiers, saisissez vos evaluations et vos grilles d entretien pour les candidats preselectionnes.',
    },
    chef_departement: {
      title: `Tableau de bord — ${user?.name?.split(' ')[0] ?? ''}`,
      lead: 'Pilotez la campagne de recrutement : filtres, preselection, entretiens et decisions finales.',
    },
  };

  const c = copy[role] ?? { title: 'Espace personnel', lead: '' };

  return (
    <section className="dash-hero">
      <div className="dash-hero-content">
        <p className="dash-hero-eyebrow">{ROLE_LABELS[role]} — UASZ</p>
        <h1 className="dash-hero-title">{c.title}</h1>
        <p className="dash-hero-lead">{c.lead}</p>
      </div>
      <div className="kpi-row">
        {role === 'candidat' && (
          <>
            <KpiCard label="Mes dossiers" value={myApps} hint="Candidatures enregistrees" />
            <KpiCard label="Campagnes ouvertes" value={openCampaigns} hint="Depot possible" />
          </>
        )}
        {role === 'enseignant' && (
          <>
            <KpiCard label="Dossiers a examiner" value={toReview + preselected} hint="Soumis et preselectionnes" />
            <KpiCard label="Preselectionnes" value={preselected} hint="Entretiens possibles" />
          </>
        )}
        {role === 'chef_departement' && stats && (
          <>
            <KpiCard label="Candidatures" value={stats.total_applications} />
            <KpiCard
              label="Preselectionnes"
              value={stats.by_status?.preselected ?? 0}
            />
            <KpiCard
              label="Retenus"
              value={stats.by_status?.selected ?? 0}
            />
          </>
        )}
      </div>
    </section>
  );
}
