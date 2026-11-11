import { useEffect, useState } from 'react';
import StatusBadge from './StatusBadge';
import CompletenessChecklist from './CompletenessChecklist';
import { formatDate, formatDateTime } from '../utils/formatDate';

const DOC_KINDS = [
  { value: 'cv', label: 'CV' },
  { value: 'doctorat', label: 'Doctorat' },
  { value: 'hdr', label: 'HDR / These' },
  { value: 'articles', label: 'Articles (bundle)' },
  { value: 'autre', label: 'Autre' },
];

export default function CandidateDossierCard({ application, client, onUploadPdf, onDownloadDocument, schedules = [] }) {
  const [completeness, setCompleteness] = useState(null);
  const docCount = application.documents?.length ?? 0;
  const mySchedules = schedules.filter((s) => s.application_id === application.id);

  useEffect(() => {
    if (!client) return;
    client.get(`/applications/${application.id}/completeness`).then((res) => setCompleteness(res.data));
  }, [client, application.id, application.documents?.length]);

  return (
    <section className="dash-section dossier-section">
      <article className="dossier-card dash-panel">
        <header className="dossier-card-header">
          <div>
            <p className="dossier-card-eyebrow">Mon dossier</p>
            <h3 className="dossier-card-title">{application.campaign?.title ?? 'Campagne'}</h3>
            <p className="muted dossier-card-meta">
              Reference n° {application.id}
              {application.campaign?.close_date && <> · Cloture {formatDate(application.campaign.close_date)}</>}
            </p>
          </div>
          <StatusBadge status={application.status} />
        </header>

        <CompletenessChecklist completeness={completeness} />

        <div className="dossier-stats">
          <div className="dossier-stat">
            <span className="dossier-stat-value">{docCount}</span>
            <span className="dossier-stat-label">PDF deposes</span>
          </div>
          <div className="dossier-stat">
            <span className="dossier-stat-value">
              {(application.conference_articles ?? 0) + (application.review_articles ?? 0)}
            </span>
            <span className="dossier-stat-label">Articles declares</span>
          </div>
          <div className="dossier-stat">
            <span className="dossier-stat-value">{application.annees_enseignement ?? 0}</span>
            <span className="dossier-stat-label">Ans enseignement</span>
          </div>
        </div>

        {mySchedules.length > 0 && (
          <div className="dossier-convocation">
            <h4>Convocation(s) entretien</h4>
            <ul className="schedule-list">
              {mySchedules.map((s) => (
                <li key={s.id}>
                  <strong>{formatDateTime(s.scheduled_at)}</strong> — {s.location}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="dossier-upload-zone">
          <h4 className="dossier-upload-title">Ajouter des pieces PDF</h4>
          <p className="muted dossier-upload-hint">
            CV et doctorat sont obligatoires pour soumettre le dossier. Format : PDF uniquement.
          </p>
          <form className="dossier-upload-form" onSubmit={(e) => onUploadPdf(e, application.id)}>
            <label className="candidature-field">
              <span className="candidature-field-label">Type de document</span>
              <select name="kind" required className="candidature-input">
                {DOC_KINDS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="dossier-file-picker">
              <span className="candidature-field-label">Fichiers</span>
              <span className="dossier-file-picker-inner">
                <span className="dossier-file-picker-icon" aria-hidden="true">
                  PDF
                </span>
                <span className="dossier-file-picker-text">Cliquez pour selectionner un ou plusieurs PDF</span>
                <input name="files" type="file" accept="application/pdf,.pdf" multiple required />
              </span>
            </label>
            <button type="submit" className="btn-primary dossier-upload-btn">
              Envoyer les documents
            </button>
          </form>
        </div>

        {docCount > 0 && (
          <div className="dossier-documents">
            <h4 className="dossier-documents-title">Pieces jointes ({docCount})</h4>
            <ul className="doc-list doc-list--pro dossier-doc-list">
              {application.documents.map((d) => (
                <li key={d.id}>
                  <span>
                    <span className="doc-kind">{d.kind}</span>
                    {d.original_filename} <span className="muted">({Math.round(d.size / 1024)} Ko)</span>
                  </span>
                  <button type="button" className="btn-outline btn-sm" onClick={() => onDownloadDocument(application.id, d)}>
                    Telecharger
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>
    </section>
  );
}
