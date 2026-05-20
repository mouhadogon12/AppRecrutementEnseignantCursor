import { useState } from 'react';
import CampaignStatusBadge from './CampaignStatusBadge';
import { CAMPAIGN_STATUS_LABELS } from '../constants';
import { formatDate } from '../utils/formatDate';

const emptyCampaign = {
  title: '',
  description: '',
  open_date: '',
  close_date: '',
  status: 'planned',
};

export default function CampaignManager({ campaigns, client, onChanged, onMessage }) {
  const [form, setForm] = useState(emptyCampaign);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setForm(emptyCampaign);
    setEditingId(null);
  };

  const startEdit = (campaign) => {
    setEditingId(campaign.id);
    setForm({
      title: campaign.title,
      description: campaign.description ?? '',
      open_date: campaign.open_date?.slice?.(0, 10) ?? campaign.open_date,
      close_date: campaign.close_date?.slice?.(0, 10) ?? campaign.close_date,
      status: campaign.status,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await client.put(`/campaigns/${editingId}`, form);
        onMessage?.('Appel a candidatures mis a jour.');
      } else {
        await client.post('/campaigns', form);
        onMessage?.('Appel a candidatures cree.');
      }
      resetForm();
      await onChanged?.();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        Object.values(err.response?.data?.errors ?? {})
          .flat()
          .join(' ') ||
        'Enregistrement impossible.';
      onMessage?.(msg);
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (campaign) => {
    if (!window.confirm(`Supprimer « ${campaign.title} » ?`)) return;
    try {
      await client.delete(`/campaigns/${campaign.id}`);
      onMessage?.('Appel a candidatures supprime.');
      if (editingId === campaign.id) resetForm();
      await onChanged?.();
    } catch (err) {
      onMessage?.(err.response?.data?.message ?? 'Suppression impossible.');
    }
  };

  return (
    <section className="dash-section dash-panel">
      <header className="dash-section-head">
        <h2>Appels a candidatures</h2>
        <p className="muted">
          Creez et gerez les campagnes de recrutement : titre, description, dates d ouverture et de cloture, statut.
        </p>
      </header>

      <form className="form-pro form-pro--grid campaign-form" onSubmit={onSubmit}>
        <h3 className="campaign-form-title">{editingId ? 'Modifier l appel' : 'Nouvel appel a candidatures'}</h3>
        <input
          placeholder="Intitule de l appel (ex. Maitre de conferences 2026)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <textarea
          placeholder="Description (departements, profil, pieces attendues…)"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
        />
        <label>
          Date d ouverture
          <input
            type="date"
            value={form.open_date}
            onChange={(e) => setForm({ ...form, open_date: e.target.value })}
            required
          />
        </label>
        <label>
          Date de cloture
          <input
            type="date"
            value={form.close_date}
            min={form.open_date || undefined}
            onChange={(e) => setForm({ ...form, close_date: e.target.value })}
            required
          />
        </label>
        <label>
          Statut
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} required>
            {Object.entries(CAMPAIGN_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <p className="muted campaign-form-hint">
          Mettez le statut sur « Ouvert » pour autoriser le depot des candidatures entre les deux dates.
        </p>
        <div className="campaign-form-actions">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Enregistrement…' : editingId ? 'Enregistrer les modifications' : 'Creer l appel'}
          </button>
          {editingId && (
            <button type="button" className="btn-outline" onClick={resetForm}>
              Annuler
            </button>
          )}
        </div>
      </form>

      <div className="campaign-list">
        <h3 className="campaign-list-title">Campagnes existantes ({campaigns.length})</h3>
        {campaigns.length === 0 && (
          <p className="muted">Aucun appel a candidatures. Creez le premier ci-dessus.</p>
        )}
        {campaigns.map((c) => (
          <article key={c.id} className="campaign-card">
            <div className="campaign-card-main">
              <div className="campaign-card-head">
                <strong>{c.title}</strong>
                <CampaignStatusBadge status={c.status} />
              </div>
              {c.description && <p className="muted campaign-card-desc">{c.description}</p>}
              <p className="campaign-card-dates">
                <span>Ouverture : {formatDate(c.open_date)}</span>
                <span>Cloture : {formatDate(c.close_date)}</span>
                {c.applications_count != null && (
                  <span>
                    {c.applications_count} candidature{c.applications_count !== 1 ? 's' : ''}
                  </span>
                )}
              </p>
            </div>
            <div className="campaign-card-actions">
              <button type="button" className="btn-outline btn-sm" onClick={() => startEdit(c)}>
                Modifier
              </button>
              <button type="button" className="btn-danger btn-sm" onClick={() => onDelete(c)}>
                Supprimer
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
