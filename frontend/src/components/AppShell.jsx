import { ROLE_LABELS } from '../constants';
import BrandLogo from './BrandLogo';
import NotificationPanel from './NotificationPanel';

export default function AppShell({
  user,
  onLogout,
  message,
  notifications,
  unreadCount,
  notifOpen,
  onToggleNotif,
  onMarkNotifRead,
  onMarkAllNotifRead,
  children,
}) {
  const roleLabel = ROLE_LABELS[user?.role] ?? user?.role;

  return (
    <div className="app-shell">
      <header className="dash-topbar">
        <div className="dash-topbar-left">
          <BrandLogo size="sm" className="dash-topbar-logo" />
          <div className="dash-topbar-brand-text">
            <span className="dash-topbar-app">Recrutement enseignants-chercheurs</span>
            <span className="dash-topbar-uni">Universite Assane Seck de Ziguinchor</span>
          </div>
        </div>
        <div className="dash-topbar-right">
          <NotificationPanel
            notifications={notifications}
            unreadCount={unreadCount}
            open={notifOpen}
            onToggle={onToggleNotif}
            onMarkRead={onMarkNotifRead}
            onMarkAllRead={onMarkAllNotifRead}
          />
          <div className="dash-user-chip">
            <span className="dash-user-avatar" aria-hidden="true">
              {(user?.name ?? '?').charAt(0).toUpperCase()}
            </span>
            <div className="dash-user-meta">
              <strong>{user?.name}</strong>
              <span>{roleLabel}</span>
            </div>
          </div>
          <button type="button" className="btn-outline" onClick={onLogout}>
            Deconnexion
          </button>
        </div>
      </header>

      {message && (
        <div className="dash-toast dash-toast--success" role="status">
          {message}
        </div>
      )}

      <main className="dash-main">{children}</main>
    </div>
  );
}
