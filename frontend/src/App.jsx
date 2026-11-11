import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import AuthPage from './components/AuthPage';
import AppShell from './components/AppShell';
import DashboardWelcome from './components/DashboardWelcome';
import StatusBadge from './components/StatusBadge';
import CampaignManager from './components/CampaignManager';
import CandidateApplicationForm from './components/CandidateApplicationForm';
import CandidateDossierCard from './components/CandidateDossierCard';
import InterviewScheduleForm from './components/InterviewScheduleForm';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api';

const emptyForm = {
  campaign_id: '',
  doctorat: '',
  hdr_ou_these_etat: '',
  annees_enseignement: 0,
  conference_articles: 0,
  review_articles: 0,
  polyvalence: '',
  reseau_chercheurs: '',
  status: 'draft',
};

const STATUS_OPTIONS = [
  'draft',
  'submitted',
  'complete',
  'incomplete',
  'preselected',
  'interviewed',
  'selected',
  'rejected',
];

function App() {
  const [mode, setMode] = useState('login');
  const [auth, setAuth] = useState({ email: '', password: '', name: '', role: 'candidat' });
  const [token, setToken] = useState(localStorage.getItem('token') ?? '');
  const [user, setUser] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [applicationSaving, setApplicationSaving] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [staffUsers, setStaffUsers] = useState([]);
  const [interviewSchedules, setInterviewSchedules] = useState([]);
  const [filters, setFilters] = useState({
    campaign_id: '',
    status: '',
    q: '',
    sort: 'preselection_score',
    order: 'desc',
    min_preselection_score: '',
    max_preselection_score: '',
    min_interview_score: '',
    max_interview_score: '',
    min_articles: '',
    min_enseignement: '',
  });

  const client = useMemo(() => {
    return axios.create({
      baseURL: API_URL,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  }, [token]);

  const buildStaffAppsQuery = useCallback(() => {
    const p = new URLSearchParams();
    if (filters.campaign_id) p.set('campaign_id', filters.campaign_id);
    if (filters.status) p.set('status', filters.status);
    if (filters.q) p.set('q', filters.q);
    if (filters.sort) p.set('sort', filters.sort);
    if (filters.order) p.set('order', filters.order);
    if (filters.min_preselection_score !== '') p.set('min_preselection_score', filters.min_preselection_score);
    if (filters.max_preselection_score !== '') p.set('max_preselection_score', filters.max_preselection_score);
    if (filters.min_interview_score !== '') p.set('min_interview_score', filters.min_interview_score);
    if (filters.max_interview_score !== '') p.set('max_interview_score', filters.max_interview_score);
    if (filters.min_articles !== '') p.set('min_articles', filters.min_articles);
    if (filters.min_enseignement !== '') p.set('min_enseignement', filters.min_enseignement);
    const qs = p.toString();
    return qs ? `?${qs}` : '';
  }, [filters]);

  const loadData = useCallback(async () => {
    if (!token) return;
    const [meRes, campaignsRes] = await Promise.all([client.get('/me'), client.get('/campaigns')]);
    setUser(meRes.data);
    setCampaigns(campaignsRes.data);

    const isCandidate = meRes.data.role === 'candidat';
    const appsUrl = isCandidate ? '/applications' : `/applications${buildStaffAppsQuery()}`;
    const appsRes = await client.get(appsUrl);
    setApplications(appsRes.data);

    const [notifRes, unreadRes, schedulesRes] = await Promise.all([
      client.get('/notifications'),
      client.get('/notifications/unread-count'),
      client.get('/interview-schedules'),
    ]);
    setNotifications(notifRes.data);
    setUnreadCount(unreadRes.data.unread_count ?? 0);
    setInterviewSchedules(schedulesRes.data);

    if (!isCandidate) {
      const statsQs = filters.campaign_id ? `?campaign_id=${filters.campaign_id}` : '';
      const statsRes = await client.get(`/dashboard/stats${statsQs}`);
      setStats(statsRes.data);
      if (meRes.data.role === 'chef_departement') {
        const staffRes = await client.get('/staff');
        setStaffUsers(staffRes.data);
      }
    } else {
      setStats(null);
      setStaffUsers([]);
    }
  }, [token, client, buildStaffAppsQuery, filters.campaign_id]);

  const loadDataRef = useRef(loadData);
  loadDataRef.current = loadData;

  useEffect(() => {
    if (!token) return;
    loadDataRef.current().catch(() => {
      setToken('');
      localStorage.removeItem('token');
    });
  }, [token]);

  const onAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const payload =
        mode === 'register' ? auth : { email: auth.email, password: auth.password };
      const route = mode === 'register' ? '/register' : '/login';
      const res = await axios.post(`${API_URL}${route}`, payload);
      setToken(res.data.token);
      localStorage.setItem('token', res.data.token);
      setMessage('Connexion reussie.');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.errors?.email?.[0] ||
        'Identifiants incorrects ou serveur indisponible.';
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const onSubmitApplication = async (e) => {
    e.preventDefault();
    setApplicationSaving(true);
    try {
      await client.post('/applications', form);
      setForm(emptyForm);
      setMessage(
        form.status === 'submitted'
          ? 'Candidature soumise au jury. Vous pouvez maintenant deposer vos PDF.'
          : 'Candidature enregistree en brouillon.',
      );
      await loadData();
    } catch (err) {
      setMessage(err.response?.data?.message ?? 'Enregistrement impossible.');
    } finally {
      setApplicationSaving(false);
    }
  };

  const onComputeScore = async (id) => {
    const res = await client.post(`/applications/${id}/compute-score`);
    setMessage(`Score calcule : ${res.data.preselection_score}/100`);
    await loadData();
  };

  const onPreselect = async (id) => {
    await client.post(`/applications/${id}/preselect`, { auto_score: true });
    setMessage('Preselection enregistree (score auto + e-mail en file si queue active).');
    await loadData();
  };

  const onScheduleInterview = async (applicationId, payload) => {
    await client.post('/interview-schedules', { application_id: applicationId, ...payload });
    setMessage('Entretien planifie — convocations envoyees (e-mail + notification).');
    await loadData();
  };

  const onMarkNotifRead = async (id) => {
    await client.post(`/notifications/${id}/read`);
    await loadData();
  };

  const onMarkAllNotifRead = async () => {
    await client.post('/notifications/read-all');
    await loadData();
  };

  const onFinalize = async (id, status) => {
    await client.post(`/applications/${id}/finalize`, { status });
    setMessage('Decision enregistree (e-mail mis en file si queue active).');
    await loadData();
  };

  const onUploadPdf = async (e, applicationId) => {
    e.preventDefault();
    const form = e.target;
    const kind = form.kind.value;
    const fileInput = form.querySelector('input[type=file][name=files]');
    const files = fileInput?.files;
    if (!files?.length) {
      setMessage('Choisissez au moins un fichier PDF.');
      return;
    }
    const body = new FormData();
    for (let i = 0; i < files.length; i += 1) {
      body.append('files[]', files[i]);
    }
    body.append('kind', kind);
    await client.post(`/applications/${applicationId}/documents`, body, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    form.reset();
    setMessage(files.length > 1 ? `${files.length} PDF envoyes (meme type).` : 'Document PDF envoye.');
    await loadData();
  };

  const downloadDocument = async (applicationId, doc) => {
    const res = await client.get(`/applications/${applicationId}/documents/${doc.id}/download`, {
      responseType: 'blob',
    });
    const url = URL.createObjectURL(res.data);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = doc.original_filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const saveDossierEvaluation = async (e, applicationId) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {};
    const score = fd.get('preselection_score');
    if (score !== '' && score != null) payload.preselection_score = Number(score);
    const note = fd.get('evaluation_note');
    if (note) payload.evaluation_note = String(note);
    const st = fd.get('dossier_status');
    if (st) payload.status = st;
    await client.put(`/applications/${applicationId}`, payload);
    setMessage('Evaluation du dossier enregistree.');
    await loadData();
  };

  const submitInterviewEvaluation = async (e, applicationId) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await client.post('/interviews', {
      application_id: applicationId,
      teaching_score: Number(fd.get('teaching_score')),
      research_score: Number(fd.get('research_score')),
      communication_score: Number(fd.get('communication_score')),
      comment: fd.get('comment') ? String(fd.get('comment')) : null,
    });
    e.target.reset();
    setMessage('Grille d entretien enregistree.');
    await loadData();
  };

  const onLogout = async () => {
    await client.post('/logout');
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    setStats(null);
  };

  if (!token) {
    return (
      <AuthPage
        mode={mode}
        setMode={(m) => {
          setMode(m);
          setAuthError('');
        }}
        auth={auth}
        setAuth={setAuth}
        onSubmit={onAuth}
        loading={authLoading}
        error={authError}
      />
    );
  }

  return (
    <AppShell
      user={user}
      onLogout={onLogout}
      message={message}
      notifications={notifications}
      unreadCount={unreadCount}
      notifOpen={notifOpen}
      onToggleNotif={() => setNotifOpen((o) => !o)}
      onMarkNotifRead={onMarkNotifRead}
      onMarkAllNotifRead={onMarkAllNotifRead}
    >
      <DashboardWelcome user={user} applications={applications} campaigns={campaigns} stats={stats} />

      {user?.role === 'chef_departement' && (
        <CampaignManager
          campaigns={campaigns}
          client={client}
          onChanged={loadData}
          onMessage={setMessage}
        />
      )}

      {user && user.role !== 'candidat' && stats && (
        <section className="dash-section dash-panel">
          <header className="dash-section-head">
            <h2>Indicateurs de la campagne</h2>
            <p className="muted">Vue synthetique des candidatures et des scores moyens.</p>
          </header>
          <div className="stats-grid stats-grid--pro">
            <div className="stat-card">
              <span className="stat-label">Candidatures</span>
              <strong>{stats.total_applications}</strong>
            </div>
            <div className="stat-card">
              <span className="stat-label">Moy. preselection</span>
              <strong>{stats.averages?.preselection_score ?? '—'}</strong>
            </div>
            <div className="stat-card">
              <span className="stat-label">Moy. entretien</span>
              <strong>{stats.averages?.interview_score ?? '—'}</strong>
            </div>
            <div className="stat-card">
              <span className="stat-label">Moy. finale</span>
              <strong>{stats.averages?.final_score ?? '—'}</strong>
            </div>
            <div className="stat-card">
              <span className="stat-label">Articles (total)</span>
              <strong>{stats.total_articles_sum}</strong>
            </div>
            <div className="stat-card">
              <span className="stat-label">PDF deposes</span>
              <strong>{stats.documents_uploaded_total}</strong>
            </div>
          </div>
          {stats.by_status && Object.keys(stats.by_status).length > 0 && (
            <div className="status-chips">
              {Object.entries(stats.by_status).map(([k, v]) => (
                <span key={k} className="status-chip-item">
                  <StatusBadge status={k} /> <em>{v}</em>
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      {user && user.role !== 'candidat' && (
        <section className="dash-section dash-panel">
          <header className="dash-section-head">
            <h2>Recherche et filtres</h2>
            <p className="muted">Affinez la liste des candidatures puis appliquez les criteres.</p>
          </header>
          <div className="filters filters--pro">
            <select value={filters.campaign_id} onChange={(e) => setFilters({ ...filters, campaign_id: e.target.value })}>
              <option value="">Toutes les campagnes</option>
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="">Tous les statuts</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input placeholder="Recherche nom / email" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
            <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
              <option value="created_at">Date</option>
              <option value="preselection_score">Score preselection</option>
              <option value="interview_score">Score entretien</option>
              <option value="final_score">Score final</option>
              <option value="conference_articles">Articles conference</option>
              <option value="review_articles">Articles revue</option>
              <option value="annees_enseignement">Annees enseignement</option>
            </select>
            <select value={filters.order} onChange={(e) => setFilters({ ...filters, order: e.target.value })}>
              <option value="desc">Ordre decroissant</option>
              <option value="asc">Ordre croissant</option>
            </select>
            <input
              placeholder="Min score preselection"
              value={filters.min_preselection_score}
              onChange={(e) => setFilters({ ...filters, min_preselection_score: e.target.value })}
            />
            <input
              placeholder="Max score preselection"
              value={filters.max_preselection_score}
              onChange={(e) => setFilters({ ...filters, max_preselection_score: e.target.value })}
            />
            <input
              placeholder="Min score entretien"
              value={filters.min_interview_score}
              onChange={(e) => setFilters({ ...filters, min_interview_score: e.target.value })}
            />
            <input
              placeholder="Min articles (total)"
              value={filters.min_articles}
              onChange={(e) => setFilters({ ...filters, min_articles: e.target.value })}
            />
            <input
              placeholder="Min annees enseignement"
              value={filters.min_enseignement}
              onChange={(e) => setFilters({ ...filters, min_enseignement: e.target.value })}
            />
            <button type="button" className="btn-primary" onClick={() => loadData()}>
              Appliquer les filtres
            </button>
          </div>
        </section>
      )}

      {user?.role === 'candidat' && (
        <CandidateApplicationForm
          campaigns={campaigns}
          form={form}
          setForm={setForm}
          onSubmit={onSubmitApplication}
          saving={applicationSaving}
        />
      )}

      {user?.role === 'candidat' &&
        applications.map((a) => (
          <CandidateDossierCard
            key={a.id}
            application={a}
            client={client}
            schedules={interviewSchedules}
            onUploadPdf={onUploadPdf}
            onDownloadDocument={downloadDocument}
          />
        ))}

      {user?.role !== 'candidat' && (
        <section className="dash-section">
          <header className="dash-section-head dash-section-head--row">
            <div>
              <h2>Candidatures</h2>
              <p className="muted">{applications.length} dossier(s) affiche(s)</p>
            </div>
          </header>
          {applications.length === 0 && (
            <div className="dash-empty">Aucune candidature ne correspond aux filtres selectionnes.</div>
          )}
          {applications.map((a) => (
            <div key={a.id} className="application-card dash-panel">
              <article className="application-card-top">
                <div className="row-main">
                  <strong className="candidate-name">{a.candidate?.name}</strong>
                  <p className="muted candidate-email">{a.candidate?.email}</p>
                  <div className="score-pills">
                    <span>
                      Preselect. <strong>{a.preselection_score ?? '—'}</strong>
                    </span>
                    <span>
                      Entretien <strong>{a.interview_score ?? '—'}</strong>
                    </span>
                    <span>
                      Articles <strong>{(a.conference_articles ?? 0) + (a.review_articles ?? 0)}</strong>
                    </span>
                    <span>
                      PDF <strong>{a.documents?.length ?? 0}</strong>
                    </span>
                  </div>
                </div>
                <div className="application-card-aside">
                  <StatusBadge status={a.status} />
                  {user?.role !== 'candidat' && (
                    <div className="actions actions--stack">
                      <button type="button" className="btn-outline btn-sm" onClick={() => onComputeScore(a.id)}>
                        Calculer score
                      </button>
                    </div>
                  )}
                  {a.scoring_breakdown && (
                    <p className="muted score-breakdown">
                      Score auto : pub. {a.scoring_breakdown.publications} · ens. {a.scoring_breakdown.experience_enseignement} ·
                      pol. {a.scoring_breakdown.polyvalence}
                    </p>
                  )}
                  {user?.role === 'chef_departement' && (
                    <div className="actions actions--stack">
                      <button type="button" className="btn-primary btn-sm" onClick={() => onPreselect(a.id)}>
                        Preselectionner
                      </button>
                      <button type="button" className="btn-secondary btn-sm" onClick={() => onFinalize(a.id, 'selected')}>
                        Retenir
                      </button>
                      <button type="button" className="btn-danger btn-sm" onClick={() => onFinalize(a.id, 'rejected')}>
                        Non retenu
                      </button>
                    </div>
                  )}
                  {a.documents?.length > 0 && (
                    <div className="doc-actions">
                      {a.documents.map((d) => (
                        <button key={d.id} type="button" className="btn-secondary btn-sm" onClick={() => downloadDocument(a.id, d)}>
                          PDF {d.kind}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </article>

              {(user?.role === 'chef_departement' || user?.role === 'enseignant') && (
                <div className="evaluation-panels evaluation-panels--pro">
                  <h4 className="eval-title">Evaluation du dossier</h4>
                <form className="eval-grid" onSubmit={(e) => saveDossierEvaluation(e, a.id)}>
                  <label>
                    Note de preselection (0–100)
                    <input
                      type="number"
                      name="preselection_score"
                      min={0}
                      max={100}
                      step={0.01}
                      defaultValue={a.preselection_score ?? ''}
                      placeholder="—"
                    />
                  </label>
                  <label className="span-2">
                    Commentaire / synthese
                    <textarea name="evaluation_note" rows={2} defaultValue={a.evaluation_note ?? ''} placeholder="Avis sur le dossier" />
                  </label>
                  <label>
                    Dossier administratif
                    <select name="dossier_status" defaultValue={['complete', 'incomplete'].includes(a.status) ? a.status : ''}>
                      <option value="">—</option>
                      <option value="complete">Complet</option>
                      <option value="incomplete">Incomplet</option>
                    </select>
                  </label>
                  <div className="eval-actions">
                    <button type="submit" className="btn-primary">
                      Enregistrer l evaluation dossier
                    </button>
                  </div>
                </form>

                {user?.role === 'chef_departement' && (a.status === 'preselected' || a.status === 'interviewed') && (
                  <InterviewScheduleForm
                    application={a}
                    juryOptions={staffUsers}
                    schedules={a.interview_schedules ?? interviewSchedules.filter((s) => s.application_id === a.id)}
                    onSchedule={onScheduleInterview}
                  />
                )}

                {(a.status === 'preselected' || a.status === 'interviewed') && (
                  <>
                    <h4 className="eval-title">Grille d evaluation (entretien)</h4>
                    <p className="muted eval-sub">
                      Aptitude pedagogique, niveau scientifique et communication — 0 a 20 par critere.
                    </p>
                    <form className="eval-grid interview-form" onSubmit={(e) => submitInterviewEvaluation(e, a.id)}>
                      <label>
                        Aptitude pedagogique (/20)
                        <input type="number" name="teaching_score" min={0} max={20} step={0.5} required />
                      </label>
                      <label>
                        Niveau scientifique (/20)
                        <input type="number" name="research_score" min={0} max={20} step={0.5} required />
                      </label>
                      <label>
                        Qualites de communication (/20)
                        <input type="number" name="communication_score" min={0} max={20} step={0.5} required />
                      </label>
                      <label className="span-3">
                        Commentaire entretien
                        <textarea name="comment" rows={2} />
                      </label>
                      <div className="eval-actions">
                        <button type="submit" className="btn-primary">
                          Enregistrer mon entretien
                        </button>
                      </div>
                    </form>
                  </>
                )}

                {a.interviews?.length > 0 && (
                  <div className="interviews-list interviews-list--pro">
                    <strong>Syntheses d entretien</strong>
                    <ul>
                      {a.interviews.map((inv) => (
                        <li key={inv.id}>
                          <span className="interview-evaluator">{inv.evaluator?.name ?? 'Evaluateur'}</span>
                          <span>
                            Enseign. {inv.teaching_score} · Rech. {inv.research_score} · Comm. {inv.communication_score}
                          </span>
                          {inv.comment && <p className="interview-comment">{inv.comment}</p>}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
            </div>
          ))}
        </section>
      )}
    </AppShell>
  );
}

export default App;
