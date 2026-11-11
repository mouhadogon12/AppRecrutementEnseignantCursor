import { useState } from 'react';
import { formatDateTime } from '../utils/formatDate';

export default function InterviewScheduleForm({ application, juryOptions, onSchedule, schedules = [] }) {
  const [form, setForm] = useState({
    scheduled_at: '',
    location: '',
    jury_user_ids: [],
  });

  const toggleJury = (id) => {
    const sid = String(id);
    setForm((f) => ({
      ...f,
      jury_user_ids: f.jury_user_ids.includes(sid)
        ? f.jury_user_ids.filter((x) => x !== sid)
        : [...f.jury_user_ids, sid],
    }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    onSchedule(application.id, {
      scheduled_at: form.scheduled_at,
      location: form.location,
      jury_user_ids: form.jury_user_ids.map(Number),
    });
    setForm({ scheduled_at: '', location: '', jury_user_ids: [] });
  };

  return (
    <div className="schedule-block">
      <h4 className="eval-title">Planification de l entretien</h4>
      <p className="muted eval-sub">Date, lieu et membres du jury — convocations e-mail et notification in-app.</p>
      <form className="eval-grid" onSubmit={onSubmit}>
        <label>
          Date et heure
          <input
            type="datetime-local"
            required
            value={form.scheduled_at}
            onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })}
          />
        </label>
        <label>
          Lieu
          <input
            required
            placeholder="Ex. Salle A12 — UFR ST"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
        </label>
        <div className="span-3">
          <span className="candidature-field-label">Membres du jury</span>
          <div className="jury-picks">
            {juryOptions.map((u) => (
              <label key={u.id} className="jury-pick">
                <input
                  type="checkbox"
                  checked={form.jury_user_ids.includes(String(u.id))}
                  onChange={() => toggleJury(u.id)}
                />
                {u.name} ({u.role})
              </label>
            ))}
          </div>
        </div>
        <div className="eval-actions">
          <button type="submit" className="btn-primary" disabled={form.jury_user_ids.length === 0}>
            Planifier et convoquer
          </button>
        </div>
      </form>
      {schedules.length > 0 && (
        <ul className="schedule-list">
          {schedules.map((s) => (
            <li key={s.id}>
              <strong>{formatDateTime(s.scheduled_at)}</strong> — {s.location}
              <span className="muted"> · {s.status}</span>
              {s.jury_members?.length > 0 && (
                <span className="muted"> · Jury : {s.jury_members.map((j) => j.name).join(', ')}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
