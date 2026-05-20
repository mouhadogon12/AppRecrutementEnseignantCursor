import { useMemo } from 'react';
import { formatDate } from '../utils/formatDate';

function Field({ label, hint, children, className = '' }) {
  return (
    <label className={`candidature-field ${className}`.trim()}>
      <span className="candidature-field-label">{label}</span>
      {children}
      {hint && <span className="candidature-field-hint">{hint}</span>}
    </label>
  );
}

export default function CandidateApplicationForm({ campaigns, form, setForm, onSubmit, saving }) {
  const openCampaigns = useMemo(() => campaigns.filter((c) => c.status === 'open'), [campaigns]);

  const selected = useMemo(
    () => openCampaigns.find((c) => String(c.id) === String(form.campaign_id)),
    [openCampaigns, form.campaign_id],
  );

  return (
    <section className="dash-section candidature-section">
      <header className="candidature-header">
        <div>
          <p className="candidature-eyebrow">Espace candidat — UASZ</p>
          <h2 className="candidature-title">Deposer ma candidature</h2>
          <p className="candidature-lead">
            Completez votre dossier academique, puis enregistrez-le en brouillon ou soumettez-le au jury.
            Les pieces PDF se deposent ensuite dans la section « Mon dossier ».
          </p>
        </div>
        <ol className="candidature-steps" aria-label="Etapes">
          <li className="candidature-step candidature-step--active">
            <span>1</span> Profil
          </li>
          <li className="candidature-step">
            <span>2</span> PDF
          </li>
          <li className="candidature-step">
            <span>3</span> Suivi
          </li>
        </ol>
      </header>

      {openCampaigns.length === 0 ? (
        <div className="candidature-empty dash-panel">
          <strong>Aucun appel ouvert pour le moment</strong>
          <p className="muted">
            Revenez lorsque le chef de departement aura publie une campagne avec le statut « Ouvert aux
            candidatures » et des dates de depot valides.
          </p>
        </div>
      ) : (
        <form className="candidature-form dash-panel" onSubmit={onSubmit}>
          <fieldset className="candidature-block">
            <legend className="candidature-block-title">
              <span className="candidature-block-num">1</span>
              Appel a candidatures
            </legend>
            <Field label="Campagne" hint="Selectionnez l appel auquel vous postulez.">
              <select
                value={form.campaign_id}
                onChange={(e) => setForm({ ...form, campaign_id: e.target.value })}
                required
                className="candidature-input"
              >
                <option value="">— Choisir une campagne —</option>
                {openCampaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </Field>
            {selected && (
              <div className="candidature-campaign-preview" role="status">
                <strong>{selected.title}</strong>
                {selected.description && <p>{selected.description}</p>}
                <dl className="candidature-campaign-dates">
                  <div>
                    <dt>Ouverture</dt>
                    <dd>{formatDate(selected.open_date)}</dd>
                  </div>
                  <div>
                    <dt>Cloture</dt>
                    <dd>{formatDate(selected.close_date)}</dd>
                  </div>
                </dl>
              </div>
            )}
          </fieldset>

          <fieldset className="candidature-block">
            <legend className="candidature-block-title">
              <span className="candidature-block-num">2</span>
              Formation et diplomes
            </legend>
            <div className="candidature-grid candidature-grid--2">
              <Field label="Doctorat" hint="Intitule, universite ou mention.">
                <input
                  className="candidature-input"
                  placeholder="Ex. Doctorat en informatique — UCAD"
                  value={form.doctorat}
                  onChange={(e) => setForm({ ...form, doctorat: e.target.value })}
                />
              </Field>
              <Field label="HDR / These d etat" hint="Laisser vide si non applicable.">
                <input
                  className="candidature-input"
                  placeholder="Ex. HDR Sciences de gestion"
                  value={form.hdr_ou_these_etat}
                  onChange={(e) => setForm({ ...form, hdr_ou_these_etat: e.target.value })}
                />
              </Field>
            </div>
          </fieldset>

          <fieldset className="candidature-block">
            <legend className="candidature-block-title">
              <span className="candidature-block-num">3</span>
              Experience et publications
            </legend>
            <div className="candidature-grid candidature-grid--3">
              <Field label="Annees d enseignement">
                <input
                  className="candidature-input"
                  type="number"
                  min={0}
                  value={form.annees_enseignement}
                  onChange={(e) => setForm({ ...form, annees_enseignement: Number(e.target.value) })}
                />
              </Field>
              <Field label="Articles (conference)">
                <input
                  className="candidature-input"
                  type="number"
                  min={0}
                  value={form.conference_articles}
                  onChange={(e) => setForm({ ...form, conference_articles: Number(e.target.value) })}
                />
              </Field>
              <Field label="Articles (revue)">
                <input
                  className="candidature-input"
                  type="number"
                  min={0}
                  value={form.review_articles}
                  onChange={(e) => setForm({ ...form, review_articles: Number(e.target.value) })}
                />
              </Field>
            </div>
          </fieldset>

          <fieldset className="candidature-block">
            <legend className="candidature-block-title">
              <span className="candidature-block-num">4</span>
              Elements complementaires
            </legend>
            <div className="candidature-grid candidature-grid--1">
              <Field label="Polyvalence" hint="Disciplines, enseignements ou competences transverses.">
                <textarea
                  className="candidature-input"
                  rows={3}
                  placeholder="Decrivez votre polyvalence academique…"
                  value={form.polyvalence}
                  onChange={(e) => setForm({ ...form, polyvalence: e.target.value })}
                />
              </Field>
              <Field label="Reseau de chercheurs" hint="Collaborations, laboratoires, projets en cours.">
                <textarea
                  className="candidature-input"
                  rows={3}
                  placeholder="Vos partenariats et collaborations scientifiques…"
                  value={form.reseau_chercheurs}
                  onChange={(e) => setForm({ ...form, reseau_chercheurs: e.target.value })}
                />
              </Field>
            </div>
          </fieldset>

          <fieldset className="candidature-block candidature-block--submit">
            <legend className="candidature-block-title">
              <span className="candidature-block-num">5</span>
              Enregistrement
            </legend>
            <p className="candidature-field-hint candidature-submit-intro">
              En brouillon, vous pourrez modifier le dossier et ajouter des PDF. La soumission informe le jury que
              votre dossier est pret a etre examine.
            </p>
            <div className="candidature-status-choices" role="radiogroup" aria-label="Statut du depot">
              <label className={`candidature-status-card ${form.status === 'draft' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="deposit_status"
                  value="draft"
                  checked={form.status === 'draft'}
                  onChange={() => setForm({ ...form, status: 'draft' })}
                />
                <span className="candidature-status-card-title">Brouillon</span>
                <span className="candidature-status-card-desc">Enregistrer sans soumettre au jury</span>
              </label>
              <label className={`candidature-status-card ${form.status === 'submitted' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="deposit_status"
                  value="submitted"
                  checked={form.status === 'submitted'}
                  onChange={() => setForm({ ...form, status: 'submitted' })}
                />
                <span className="candidature-status-card-title">Soumettre</span>
                <span className="candidature-status-card-desc">Transmettre le dossier au jury</span>
              </label>
            </div>
            <button type="submit" className="btn-primary candidature-submit" disabled={saving}>
              {saving ? 'Enregistrement en cours…' : 'Enregistrer la candidature'}
            </button>
          </fieldset>
        </form>
      )}
    </section>
  );
}
