import React from 'react';
import { useNotifications } from '../../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { X, CheckCheck, AlertTriangle, Clock, ShoppingCart, Receipt } from 'lucide-react';
import { formatDateTime } from '../../utils/formatters';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose }) => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'LOW_STOCK':
        return <AlertTriangle size={18} className="text-danger" />;
      case 'AGING_READY':
        return <Clock size={18} className="text-warning" />;
      case 'PENDING_PO':
        return <ShoppingCart size={18} className="text-info" />;
      case 'OVERDUE_INVOICE':
        return <Receipt size={18} className="text-danger" />;
      default:
        return <AlertTriangle size={18} className="text-primary" />;
    }
  };

  const handleClickItem = (item: any) => {
    markAsRead(item.id);
    if (item.actionUrl) {
      navigate(item.actionUrl);
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ justifyContent: 'flex-end', padding: 0 }}>
      <div
        className="bg-white h-100 shadow-lg d-flex flex-direction-column flex-column"
        style={{ width: '100%', maxWidth: 420, zIndex: 1065 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-3 border-bottom d-flex align-items-center justify-content-between bg-light">
          <div>
            <h6 className="fw-bold mb-0">Notifications & Alerts</h6>
            <span className="text-muted small">
              {unreadCount > 0 ? `${unreadCount} unread system alerts` : 'All alerts caught up'}
            </span>
          </div>
          <div className="d-flex align-items-center gap-1">
            {unreadCount > 0 && (
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 p-1 px-2"
                onClick={markAllAsRead}
                title="Mark all as read"
              >
                <CheckCheck size={14} />
                <span className="small">Mark All</span>
              </button>
            )}
            <button
              type="button"
              className="btn btn-sm btn-light border-0 rounded-circle p-1"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* List Body */}
        <div className="overflow-auto flex-grow-1 p-2">
          {notifications.length > 0 ? (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3 rounded mb-2 border cursor-pointer transition ${
                  !n.read ? 'bg-primary-subtle border-primary-subtle' : 'bg-white'
                }`}
                style={{ cursor: 'pointer' }}
                onClick={() => handleClickItem(n)}
              >
                <div className="d-flex align-items-start gap-2">
                  <div className="mt-1 flex-shrink-0">{getIcon(n.type)}</div>
                  <div className="flex-grow-1">
                    <div className="d-flex align-items-center justify-content-between">
                      <span className="fw-semibold small text-dark">{n.title}</span>
                      <span className="text-muted" style={{ fontSize: '0.68rem' }}>
                        {formatDateTime(n.timestamp)}
                      </span>
                    </div>
                    <p className="text-secondary small mb-1 mt-1">{n.message}</p>
                    {n.actionUrl && (
                      <span className="text-primary small fw-semibold" style={{ fontSize: '0.75rem' }}>
                        View Details →
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-5 text-muted small">No notifications found</div>
          )}
        </div>
      </div>
    </div>
  );
};

