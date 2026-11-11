import { formatDate } from '../utils/formatDate';

export default function NotificationPanel({ notifications, unreadCount, onMarkRead, onMarkAllRead, open, onToggle }) {
  return (
    <div className="notif-wrap">
      <button type="button" className="notif-bell" onClick={onToggle} aria-label="Notifications">
        Notifications
        {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
      </button>
      {open && (
        <div className="notif-panel">
          <div className="notif-panel-head">
            <strong>Notifications</strong>
            {unreadCount > 0 && (
              <button type="button" className="btn-outline btn-sm" onClick={onMarkAllRead}>
                Tout marquer lu
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <p className="muted notif-empty">Aucune notification.</p>
          ) : (
            <ul className="notif-list">
              {notifications.map((n) => (
                <li key={n.id} className={n.read_at ? 'notif-item is-read' : 'notif-item'}>
                  <strong>{n.title}</strong>
                  <p>{n.message}</p>
                  <small className="muted">{formatDate(n.created_at)}</small>
                  {!n.read_at && (
                    <button type="button" className="btn-outline btn-sm" onClick={() => onMarkRead(n.id)}>
                      Marquer lu
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
