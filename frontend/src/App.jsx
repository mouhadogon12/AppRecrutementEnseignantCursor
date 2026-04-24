import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';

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

const DOC_KINDS = [
  { value: 'cv', label: 'CV' },
  { value: 'doctorat', label: 'Doctorat' },
  { value: 'hdr', label: 'HDR / These' },
  { value: 'articles', label: 'Articles (bundle)' },
  { value: 'autre', label: 'Autre' },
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

    if (!isCandidate) {
      const statsQs = filters.campaign_id ? `?campaign_id=${filters.campaign_id}` : '';
      const statsRes = await client.get(`/dashboard/stats${statsQs}`);
      setStats(statsRes.data);
    } else {
      setStats(null);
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
    const payload =
      mode === 'register' ? auth : { email: auth.email, password: auth.password };
    const route = mode === 'register' ? '/register' : '/login';
    const res = await axios.post(`${API_URL}${route}`, payload);
    setToken(res.data.token);
    localStorage.setItem('token', res.data.token);
    setMessage('Connexion reussie.');
  };

  const onSubmitApplication = async (e) => {
    e.preventDefault();
    await client.post('/applications', form);
    setForm(emptyForm);
    setMessage('Candidature enregistree.');
    await loadData();
  };

  const onPreselect = async (id) => {
    await client.put(`/applications/${id}`, { status: 'preselected' });
    setMessage('Preselection enregistree (e-mail mis en file si queue active).');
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
      <main className="container">
        <h1>Plateforme Recrutement Enseignants-Chercheurs</h1>
        <form onSubmit={onAuth} className="card">
          <h2>{mode === 'register' ? 'Inscription' : 'Connexion'}</h2>
          {mode === 'register' && (
            <>
              <input
                placeholder="Nom complet"
                value={auth.name}
                onChange={(e) => setAuth({ ...auth, name: e.target.value })}
              />
              <select value={auth.role} onChange={(e) => setAuth({ ...auth, role: e.target.value })}>
                <option value="candidat">Candidat</option>
                <option value="enseignant">Enseignant</option>
                <option value="chef_departement">Chef de departement</option>
              </select>
            </>
          )}
          <input type="email" placeholder="Email" value={auth.email} onChange={(e) => setAuth({ ...auth, email: e.target.value })} />
          <input type="password" placeholder="Mot de passe" value={auth.password} onChange={(e) => setAuth({ ...auth, password: e.target.value })} />
          <button type="submit">{mode === 'register' ? 'Creer le compte' : 'Se connecter'}</button>
          <button type="button" className="secondary" onClick={() => setMode(mode === 'register' ? 'login' : 'register')}>
            {mode === 'register' ? 'J ai deja un compte' : 'Creer un compte'}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="container">
      <header className="header">
        <h1>Espace {user?.role?.replace('_', ' ')}</h1>
        <button type="button" onClick={onLogout}>
          Deconnexion
        </button>
      </header>
      {message && <p className="message">{message}</p>}

      {user && user.role !== 'candidat' && stats && (
        <section className="card">
          <h2>Tableau de bord</h2>
          <div className="stats-grid">
            <div className="stat">
              <span className="stat-label">Candidatures</span>
              <strong>{stats.total_applications}</strong>
            </div>
            <div className="stat">
              <span className="stat-label">Moy. preselection</span>
              <strong>{stats.averages?.preselection_score ?? '—'}</strong>
            </div>
            <div className="stat">
              <span className="stat-label">Moy. entretien</span>
              <strong>{stats.averages?.interview_score ?? '—'}</strong>
            </div>
            <div className="stat">
              <span className="stat-label">Moy. finale</span>
              <strong>{stats.averages?.final_score ?? '—'}</strong>
            </div>
            <div className="stat">
              <span className="stat-label">Articles (somme)</span>
              <strong>{stats.total_articles_sum}</strong>
            </div>
            <div className="stat">
              <span className="stat-label">PDF deposes</span>
              <strong>{stats.documents_uploaded_total}</strong>
            </div>
          </div>
          {stats.by_status && (
            <ul className="status-list">
              {Object.entries(stats.by_status).map(([k, v]) => (
                <li key={k}>
                  <code>{k}</code> : {v}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {user && user.role !== 'candidat' && (
        <section className="card">
          <h2>Filtres et tri</h2>
          <p className="muted">Modifiez les criteres puis cliquez sur Appliquer pour recharger la liste et les statistiques.</p>
          <div className="filters">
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
            <button type="button" onClick={() => loadData()}>
              Appliquer les filtres
            </button>
          </div>
        </section>
      )}

      {user?.role === 'candidat' && (
        <section className="card">
          <h2>Deposer une candidature</h2>
          <form onSubmit={onSubmitApplication} className="grid">
            <select value={form.campaign_id} onChange={(e) => setForm({ ...form, campaign_id: e.target.value })} required>
              <option value="">Choisir une campagne</option>
              {campaigns.filter((c) => c.status === 'open').map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <input placeholder="Doctorat" value={form.doctorat} onChange={(e) => setForm({ ...form, doctorat: e.target.value })} />
            <input placeholder="HDR / These d etat" value={form.hdr_ou_these_etat} onChange={(e) => setForm({ ...form, hdr_ou_these_etat: e.target.value })} />
            <input type="number" placeholder="Annees enseignement" value={form.annees_enseignement} onChange={(e) => setForm({ ...form, annees_enseignement: Number(e.target.value) })} />
            <input type="number" placeholder="Articles conference" value={form.conference_articles} onChange={(e) => setForm({ ...form, conference_articles: Number(e.target.value) })} />
            <input type="number" placeholder="Articles revue" value={form.review_articles} onChange={(e) => setForm({ ...form, review_articles: Number(e.target.value) })} />
            <textarea placeholder="Polyvalence" value={form.polyvalence} onChange={(e) => setForm({ ...form, polyvalence: e.target.value })} />
            <textarea placeholder="Reseau de chercheurs" value={form.reseau_chercheurs} onChange={(e) => setForm({ ...form, reseau_chercheurs: e.target.value })} />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="draft">Brouillon</option>
              <option value="submitted">Soumis</option>
            </select>
            <button type="submit">Enregistrer</button>
          </form>
        </section>
      )}

      {user?.role === 'candidat' &&
        applications.map((a) => (
          <section key={a.id} className="card">
            <h3>
              Dossier #{a.id} — {a.campaign?.title}
            </h3>
            <p className="muted">Statut : {a.status}</p>
            <p className="muted">Vous pouvez selectionner plusieurs PDF d un coup pour le meme type (ex. plusieurs articles).</p>
            <form className="upload-row" onSubmit={(e) => onUploadPdf(e, a.id)}>
              <select name="kind" required>
                {DOC_KINDS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
              <input name="files" type="file" accept="application/pdf,.pdf" multiple required />
              <button type="submit">Envoyer PDF</button>
            </form>
            {a.documents?.length > 0 && (
              <ul className="doc-list">
                {a.documents.map((d) => (
                  <li key={d.id}>
                    <span>
                      [{d.kind}] {d.original_filename} ({Math.round(d.size / 1024)} Ko)
                    </span>
                    <button type="button" className="secondary" onClick={() => downloadDocument(a.id, d)}>
                      Telecharger
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

      <section className="card">
        <h2>Liste des candidatures</h2>
        {applications.map((a) => (
          <div key={a.id} className="app-entry">
            <article className="row">
              <div className="row-main">
                <strong>{a.candidate?.name}</strong>
                <span className="muted"> — {a.status}</span>
                {user?.role !== 'candidat' && (
                  <div className="meta">
                    preselect. {a.preselection_score ?? '—'} | entretien {a.interview_score ?? '—'} | art.{' '}
                    {(a.conference_articles ?? 0) + (a.review_articles ?? 0)} | PDF {a.documents?.length ?? 0}
                  </div>
                )}
              </div>
              {user?.role === 'chef_departement' && (
                <div className="actions">
                  <button type="button" onClick={() => onPreselect(a.id)}>
                    Preselectionner
                  </button>
                  <button type="button" className="secondary" onClick={() => onFinalize(a.id, 'selected')}>
                    Selection finale
                  </button>
                  <button type="button" className="danger" onClick={() => onFinalize(a.id, 'rejected')}>
                    Rejeter
                  </button>
                </div>
              )}
              {user?.role !== 'candidat' && a.documents?.length > 0 && (
                <div className="actions">
                  {a.documents.map((d) => (
                    <button key={d.id} type="button" className="secondary" onClick={() => downloadDocument(a.id, d)}>
                      PDF {d.kind}
                    </button>
                  ))}
                </div>
              )}
            </article>

            {(user?.role === 'chef_departement' || user?.role === 'enseignant') && (
              <div className="evaluation-panels">
                <h4 className="eval-title">Evaluation du dossier (chef et enseignants)</h4>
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
                    <button type="submit">Enregistrer l evaluation dossier</button>
                  </div>
                </form>

                {(a.status === 'preselected' || a.status === 'interviewed') && (
                  <>
                    <h4 className="eval-title">Grille d entretien (0–20 par critere)</h4>
                    <form className="eval-grid interview-form" onSubmit={(e) => submitInterviewEvaluation(e, a.id)}>
                      <label>
                        Enseignement
                        <input type="number" name="teaching_score" min={0} max={20} step={0.5} required />
                      </label>
                      <label>
                        Recherche
                        <input type="number" name="research_score" min={0} max={20} step={0.5} required />
                      </label>
                      <label>
                        Communication
                        <input type="number" name="communication_score" min={0} max={20} step={0.5} required />
                      </label>
                      <label className="span-3">
                        Commentaire entretien
                        <textarea name="comment" rows={2} />
                      </label>
                      <div className="eval-actions">
                        <button type="submit">Enregistrer mon entretien</button>
                      </div>
                    </form>
                  </>
                )}

                {a.interviews?.length > 0 && (
                  <div className="interviews-list">
                    <strong>Entretiens deja saisis</strong>
                    <ul>
                      {a.interviews.map((inv) => (
                        <li key={inv.id}>
                          {inv.evaluator?.name ?? 'Evaluateur'} — enseign. {inv.teaching_score} / rech. {inv.research_score} / comm.{' '}
                          {inv.communication_score}
                          {inv.comment ? ` — ${inv.comment}` : ''}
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
    </main>
  );
}

export default App;
