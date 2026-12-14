import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Bell,
  Search,
  LogOut,
  Shield,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { CHILLMOUNT_LOGO } from '../../constants/assets';

interface TopNavProps {
  onToggleSidebar: () => void;
  onOpenMobileSidebar: () => void;
  onOpenNotifications: () => void;
  onOpenSearch: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  onToggleSidebar,
  onOpenMobileSidebar,
  onOpenNotifications,
  onOpenSearch,
}) => {
  const { currentUser, role, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    setIsUserMenuOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <header className="bms-topnav">
      {/* Left Side */}
      <div className="topnav-left">
        <button
          type="button"
          className="btn btn-sm btn-light border-0 d-md-none"
          onClick={onOpenMobileSidebar}
          aria-label="Open sidebar"
        >
          <Menu size={20} />
        </button>

        <button
          type="button"
          className="btn btn-sm btn-light border d-none d-md-flex align-items-center justify-content-center p-1 px-2"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar collapse"
          title="Toggle sidebar width"
        >
          <Menu size={18} />
        </button>

        {/* Mountain Enterprises / Chillmount Static Company Branding Badge (No dropdown) */}
        <div className="d-flex align-items-center gap-2 px-2 py-1 rounded bg-light border">
          <img
            src={CHILLMOUNT_LOGO}
            alt="Chillmount"
            className="rounded-circle flex-shrink-0 shadow-sm"
            style={{ width: 26, height: 26, objectFit: 'cover', border: '1.5px solid #d4af37' }}
          />
          <div className="text-start d-none d-sm-block">
            <div className="text-truncate fw-bold text-dark" style={{ maxWidth: 220, fontSize: '0.85rem', lineHeight: 1.2 }}>
              Mountain enterprises
            </div>
            <div className="text-muted" style={{ fontSize: '0.68rem', lineHeight: 1 }}>
              Thirumullaivoyal, Chennai
            </div>
          </div>
        </div>
      </div>

      {/* Right Side */}
      <div className="topnav-right">
        {/* Global Search Button */}
        <button
          type="button"
          className="global-search-btn d-none d-lg-flex"
          onClick={onOpenSearch}
          title="Search anything (Customers, Batches, Orders, Invoices)"
        >
          <Search size={15} />
          <span>Search modules & records...</span>
          <kbd className="ms-auto bg-white text-muted px-1 border rounded font-monospace" style={{ fontSize: '0.68rem' }}>
            Ctrl+K
          </kbd>
        </button>

        {/* Quick Search icon on smaller screens */}
        <button
          type="button"
          className="btn btn-sm btn-light border d-lg-none p-2"
          onClick={onOpenSearch}
          aria-label="Search"
        >
          <Search size={16} />
        </button>

        {/* Active Role Indicator Badge (Read-Only) */}
        <div className="d-none d-sm-flex align-items-center gap-1 px-2 py-1 rounded border bg-white">
          <Shield size={14} className={role === 'ADMIN' ? 'text-danger' : 'text-primary'} />
          <span className="small text-muted fw-semibold">Role:</span>
          <span
            className={`badge ${
              role === 'ADMIN'
                ? 'bg-danger-subtle text-danger border border-danger-subtle'
                : 'bg-primary-subtle text-primary border border-primary-subtle'
            }`}
          >
            {role === 'ADMIN' ? 'Admin' : 'Management'}
          </span>
        </div>

        {/* Notifications Bell */}
        <button
          type="button"
          className="btn btn-sm btn-light border position-relative p-2"
          onClick={onOpenNotifications}
          aria-label="Notifications"
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span
              className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
              style={{ fontSize: '0.65rem' }}
            >
              {unreadCount}
            </span>
          )}
        </button>

        {/* User Profile Menu */}
        <div className="position-relative">
          <button
            type="button"
            className="btn btn-sm btn-light border p-1 d-flex align-items-center gap-2"
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            title="User Profile & Logout"
          >
            <div
              className={`rounded-circle text-white d-flex align-items-center justify-content-center fw-bold ${
                role === 'ADMIN' ? 'bg-danger' : 'bg-primary'
              }`}
              style={{ width: 28, height: 28, fontSize: '0.8rem' }}
            >
              {currentUser?.name?.slice(0, 1) || 'U'}
            </div>
            <div className="text-start d-none d-md-block pe-1">
              <div className="fw-semibold text-dark" style={{ fontSize: '0.8rem', lineHeight: 1.1 }}>
                {currentUser?.name || 'User'}
              </div>
              <div className="text-muted" style={{ fontSize: '0.68rem', lineHeight: 1 }}>
                {currentUser?.username ? `@${currentUser.username}` : (role === 'ADMIN' ? 'admin' : 'Manager')}
              </div>
            </div>
          </button>

          {isUserMenuOpen && (
            <div
              className="dropdown-menu show shadow-lg border p-2 position-absolute end-0"
              style={{ minWidth: 230, top: '100%', zIndex: 1050 }}
            >
              <div className="px-2 py-2 border-bottom mb-1">
                <div className="fw-bold small">{currentUser?.name}</div>
                <div className="text-muted small" style={{ fontSize: '0.75rem' }}>
                  {currentUser?.email}
                </div>
                <div className="d-flex align-items-center gap-1 mt-1">
                  <span
                    className={`badge ${
                      role === 'ADMIN'
                        ? 'bg-danger-subtle text-danger'
                        : 'bg-primary-subtle text-primary'
                    }`}
                  >
                    {role === 'ADMIN' ? 'Admin' : 'Management'}
                  </span>
                  <span className="badge bg-secondary-subtle text-secondary">
                    {currentUser?.department || 'Operations'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="dropdown-item text-danger d-flex align-items-center gap-2 rounded mt-1 py-2"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                <span className="fw-medium">Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
