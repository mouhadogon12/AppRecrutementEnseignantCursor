import { useState } from 'react';
import BrandLogo from './BrandLogo';

const ROLE_OPTIONS = [
  { value: 'candidat', label: 'Candidat', desc: 'Deposer et suivre ma candidature' },
  { value: 'enseignant', label: 'Enseignant', desc: 'Evaluer les dossiers et entretiens' },
  { value: 'chef_departement', label: 'Chef de departement', desc: 'Piloter la campagne et les decisions' },
];

export default function AuthPage({ mode, setMode, auth, setAuth, onSubmit, loading, error }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="auth-page">
      <aside className="auth-brand" aria-hidden="false">
        <div className="auth-brand-inner">
          <BrandLogo size="lg" className="auth-brand-logo" />
          <p className="auth-brand-eyebrow">Appel a candidatures</p>
          <h1 className="auth-brand-title">Enseignants-chercheurs</h1>
          <p className="auth-brand-lead">
            Plateforme securisee pour le depot des candidatures, l evaluation des dossiers et la gestion des
            campagnes de recrutement.
          </p>
          <ul className="auth-features">
            <li>Depot en ligne et suivi du dossier</li>
            <li>Evaluation par le jury et grille d entretien</li>
            <li>Notifications et decisions tracees</li>
          </ul>
        </div>
        <div className="auth-brand-footer">
          <span>Service des ressources humaines</span>
        </div>
      </aside>

      <section className="auth-panel">
        <div className="auth-panel-inner">
          <header className="auth-panel-header">
            <h2 className="auth-panel-title">Espace Authentification</h2>
            <p className="auth-panel-subtitle">
              {mode === 'login'
                ? 'Connectez-vous pour acceder a votre espace.'
                : 'Creez un compte pour participer a une campagne.'}
            </p>
          </header>

          <div className="auth-tabs" role="tablist" aria-label="Mode d authentification">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'auth-tab--active' : ''}`}
              onClick={() => setMode('login')}
            >
              Connexion
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'auth-tab--active' : ''}`}
              onClick={() => setMode('register')}
            >
              Inscription
            </button>
          </div>

          <form className="auth-form" onSubmit={onSubmit} noValidate>
            {error && (
              <div className="auth-alert auth-alert--error" role="alert">
                {error}
              </div>
            )}

            {mode === 'register' && (
              <>
                <div className="auth-field">
                  <label htmlFor="auth-name">Nom complet</label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={auth.name}
                    onChange={(e) => setAuth({ ...auth, name: e.target.value })}
                    placeholder="Ex. Aminata Diop"
                  />
                </div>
                <div className="auth-field">
                  <label htmlFor="auth-role">Profil</label>
                  <select
                    id="auth-role"
                    value={auth.role}
                    onChange={(e) => setAuth({ ...auth, role: e.target.value })}
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                  <p className="auth-field-hint">
                    {ROLE_OPTIONS.find((r) => r.value === auth.role)?.desc}
                  </p>
                </div>
              </>
            )}

            <div className="auth-field">
              <label htmlFor="auth-email">Adresse e-mail</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={auth.email}
                onChange={(e) => setAuth({ ...auth, email: e.target.value })}
                placeholder="nom@univ.sn"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="auth-password">Mot de passe</label>
              <div className="auth-password-wrap">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  minLength={6}
                  value={auth.password}
                  onChange={(e) => setAuth({ ...auth, password: e.target.value })}
                  placeholder="Minimum 6 caracteres"
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showPassword ? 'Masquer' : 'Afficher'}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? 'Chargement…' : mode === 'register' ? 'Creer mon compte' : 'Se connecter'}
            </button>
          </form>

          <p className="auth-legal">
            En vous connectant, vous acceptez l usage de la plateforme dans le cadre des procedures officielles de
            recrutement.
          </p>
        </div>
      </section>
    </div>
  );
}
