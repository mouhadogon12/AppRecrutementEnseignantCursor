export default function CompletenessChecklist({ completeness }) {
  if (!completeness) return null;

  return (
    <div className="completeness-box">
      <div className="completeness-head">
        <h4>Completude du dossier</h4>
        <span className={`completeness-pct ${completeness.is_complete ? 'is-ok' : 'is-pending'}`}>
          {completeness.completion_percent}%
        </span>
      </div>
      <div className="completeness-bar">
        <span style={{ width: `${completeness.completion_percent}%` }} />
      </div>
      <ul className="completeness-list">
        {completeness.field_checks?.map((c) => (
          <li key={c.key} className={c.ok ? 'ok' : 'missing'}>
            {c.ok ? '✓' : '○'} {c.label}
          </li>
        ))}
        {completeness.document_checks?.map((c) => (
          <li key={c.kind} className={c.ok ? 'ok' : 'missing'}>
            {c.ok ? '✓' : '○'} {c.label}
          </li>
        ))}
      </ul>
      {!completeness.can_submit && (
        <p className="completeness-warn">
          Completez les elements manquants avant de soumettre officiellement votre dossier.
        </p>
      )}
    </div>
  );
}
