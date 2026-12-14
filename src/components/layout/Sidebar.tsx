import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { NAVIGATION_CONFIG } from '../../app/navigation';
import { useAuth } from '../../context/AuthContext';
import { ChevronDown, ChevronRight, Snowflake, Menu, X } from 'lucide-react';
import { CHILLMOUNT_LOGO } from '../../constants/assets';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  onToggle,
  isMobileOpen = false,
  onMobileClose,
}) => {
  const { role, currentUser } = useAuth();
  const location = useLocation();

  // Collapsible section state
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    Dashboard: true,
    Masters: true,
    Purchasing: true,
    Inventory: true,
    Production: true,
    Sales: true,
    Invoicing: true,
    Payments: true,
    'Job Work': true,
    Reports: false,
    Settings: false,
  });

  const toggleSection = (section: string) => {
    if (isCollapsed) onToggle();
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="modal-overlay d-md-none"
          style={{ zIndex: 1045 }}
          onClick={onMobileClose}
        />
      )}

      <aside
        className={`bms-sidebar ${isCollapsed ? 'collapsed' : ''} ${
          isMobileOpen ? 'd-flex' : 'd-none d-md-flex'
        }`}
        style={
          isMobileOpen
            ? {
                position: 'fixed',
                top: 0,
                left: 0,
                bottom: 0,
                width: 270,
                zIndex: 1050,
                display: 'flex',
              }
            : undefined
        }
      >
        {/* Brand Header */}
        <div className="sidebar-header">
          <NavLink to="/dashboard/overview" className="sidebar-brand d-flex align-items-center gap-2">
            <img
              src={CHILLMOUNT_LOGO}
              alt="Chillmount"
              className="rounded-circle shadow-sm"
              style={{ width: 34, height: 34, objectFit: 'cover', border: '1.5px solid #d4af37' }}
            />
            {!isCollapsed && (
              <div className="d-flex flex-column text-start">
                <span className="fw-bold text-white lh-1">Chillmount</span>
                <span className="text-white-50" style={{ fontSize: '0.68rem', letterSpacing: '0.4px' }}>Mountain Enterprises</span>
              </div>
            )}
          </NavLink>

          <button
            type="button"
            className="btn btn-sm btn-link text-white-50 p-1 d-md-none"
            onClick={onMobileClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="sidebar-nav-container">
          {NAVIGATION_CONFIG.map((section, sIdx) => {
            // Filter section items according to user role
            const visibleItems = section.items.filter((item) => {
              if (role === 'ADMIN') return true;
              if (!item.roles) return true;
              return item.roles.includes(role);
            });

            if (visibleItems.length === 0) return null;

            const isOpen = openSections[section.sectionTitle] ?? true;

            return (
              <div key={sIdx} className="mb-2">
                {!isCollapsed && (
                  <div
                    className="nav-section-title d-flex align-items-center justify-content-between"
                    style={{ cursor: 'pointer' }}
                    onClick={() => toggleSection(section.sectionTitle)}
                  >
                    <span>{section.sectionTitle}</span>
                    <span>{isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}</span>
                  </div>
                )}

                {(isOpen || isCollapsed) && (
                  <div className="nav-items-group">
                    {visibleItems.map((item, iIdx) => {
                      const Icon = item.icon;
                      const isActive = location.pathname.startsWith(item.path);

                      return (
                        <NavLink
                          key={iIdx}
                          to={item.path}
                          className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                          title={isCollapsed ? item.title : undefined}
                          onClick={() => {
                            if (isMobileOpen && onMobileClose) onMobileClose();
                          }}
                        >
                          <Icon size={18} className="flex-shrink-0" />
                          {!isCollapsed && (
                            <>
                              <span className="text-truncate">{item.title}</span>
                              {item.badge && (
                                <span className={`badge bg-${item.badgeVariant || 'primary'} ms-auto`}>
                                  {item.badge}
                                </span>
                              )}
                            </>
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sidebar Footer info */}
        {!isCollapsed && (
          <div className="p-3 border-top border-white-10 text-muted" style={{ fontSize: '0.75rem' }}>
            <div className="text-white-50 fw-semibold text-truncate">{currentUser?.name}</div>
            <div className="badge bg-secondary-subtle text-light px-2 py-1 mt-1">
              Role: {currentUser?.roleName}
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

