import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { Modal } from '../../components/common/Modal';
import { settingsService } from '../../services/settingsService';
import { User, UserRole } from '../../types';
import {
  ShieldCheck,
  Plus,
  Shield,
  Briefcase,
  Check,
  X,
  Edit2,
  Trash2,
  Lock,
  User as UserIcon,
  Mail,
  Building,
} from 'lucide-react';

export const UsersRolesPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [deleteTargetUser, setDeleteTargetUser] = useState<User | null>(null);
  const [errorModalMessage, setErrorModalMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState<{
    name: string;
    username: string;
    email: string;
    password: string;
    role: UserRole;
    department: string;
  }>({
    name: '',
    username: '',
    email: '',
    password: '',
    role: 'ADMIN',
    department: 'Administration',
  });

  const loadUsers = () => {
    setLoading(true);
    settingsService.getUsers().then((res) => {
      setUsers(res);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleOpenAdd = () => {
    setEditingUserId(null);
    setFormData({
      name: '',
      username: '',
      email: '',
      password: '',
      role: 'ADMIN',
      department: 'Administration',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUserId(user.id);
    setFormData({
      name: user.name,
      username: user.username || (user.role === 'ADMIN' ? 'admin' : 'Manager'),
      email: user.email,
      password: user.password || (user.role === 'ADMIN' ? 'admin' : 'Manager'),
      role: user.role,
      department: user.department || 'Operations',
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.role) return;

    // Check duplicate username or email on the frontend
    const trimmedUsername = formData.username.trim().toLowerCase();
    const trimmedEmail = formData.email.trim().toLowerCase();

    const dup = users.find(
      (u) =>
        u.id !== editingUserId &&
        ((u.username && u.username.toLowerCase() === trimmedUsername) ||
          u.email.toLowerCase() === trimmedEmail)
    );
    if (dup) {
      setErrorModalMessage(`Duplicate Entry: A user account with this username (${formData.username}) or email (${formData.email}) already exists.`);
      return;
    }

    try {
      setSaving(true);
      await settingsService.saveUser({
        id: editingUserId || undefined,
        name: formData.name.trim(),
        username: formData.username.trim(),
        email: formData.email.trim(),
        password: formData.password.trim(),
        role: formData.role,
        roleName: formData.role === 'ADMIN' ? 'System Administrator' : 'Executive Management',
        department: formData.department.trim() || (formData.role === 'ADMIN' ? 'Administration' : 'Management'),
      });

      setIsModalOpen(false);
      loadUsers();
    } catch (err: any) {
      setErrorModalMessage(err.message || 'Duplicate Entry or saving error occurred');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTargetUser) return;
    try {
      await settingsService.deleteUser(deleteTargetUser.id);
      setDeleteTargetUser(null);
      loadUsers();
    } catch (err: any) {
      setErrorModalMessage(err.message || 'Failed to delete user');
    }
  };

  const roleDefinitions: {
    role: UserRole;
    name: string;
    badgeClass: string;
    icon: any;
    desc: string;
    access: string[];
    restrictions: string[];
  }[] = [
      {
        role: 'ADMIN',
        name: 'System Administrator',
        badgeClass: 'bg-danger-subtle text-danger border border-danger-subtle',
        icon: Shield,
        desc: 'Full administrative and operational authority across all business management system modules and configurations.',
        access: [
          'Complete Master Data CRUD (Customers, Vendors, Materials, Recipes)',
          'Full Purchasing & PO Management',
          'Production Batch Scheduling & Aging Management',
          'Sales Orders & Cold-Chain Dispatch Challans',
          'GST & Non-GST Tax Invoicing & Invoice Editing',
          'Customer Payments & Outstanding Allocation',
          'Gmail & SMTP Settings Configuration',
          'User Management & Role Permissions',
        ],
        restrictions: ['None (Superuser privileges)'],
      },
      {
        role: 'MANAGEMENT',
        name: 'Executive Management (View-Only)',
        badgeClass: 'bg-primary-subtle text-primary border border-primary-subtle',
        icon: Briefcase,
        desc: 'High-level executive oversight and analytics access. Designed for leadership review without operational modification risks.',
        access: [
          'Executive Dashboard Overview & Business Analytics',
          'Live Inventory Stock Valuation & Warehouse Statements',
          'Sales & Revenue History Reports',
          'Production Traceability & Aging Batch Monitoring',
          'Outstanding Receivables & Customer Payment Ledgers',
          'GST & GSTR-1 Tax Summary Reports',
        ],
        restrictions: [
          'View-Only: Cannot create, edit, or delete any operational records',
          'Cannot modify Gmail SMTP or system configurations',
        ],
      },
    ];

  const columns: Column<User>[] = [
    {
      header: 'Full Name',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => (
        <div>
          <span className="fw-bold text-dark">{row.name}</span>
          <div className="small text-muted font-monospace" style={{ fontSize: '0.72rem' }}>
            ID: {row.id}
          </div>
        </div>
      ),
    },
    {
      header: 'Username',
      accessorKey: 'username',
      sortable: true,
      cell: (row) => (
        <span className="badge bg-light text-dark border font-monospace px-2 py-1">
          {row.username || (row.role === 'ADMIN' ? 'admin' : 'Manager')}
        </span>
      ),
    },
    {
      header: 'Email Address',
      accessorKey: 'email',
      sortable: true,
      cell: (row) => <span className="text-secondary small">{row.email}</span>,
    },
    {
      header: 'Department',
      accessorKey: 'department',
      sortable: true,
      cell: (row) => row.department || (row.role === 'ADMIN' ? 'Administration' : 'Management'),
    },
    {
      header: 'Assigned Role',
      accessorKey: 'role',
      sortable: true,
      cell: (row) => (
        <span
          className={`badge ${row.role === 'ADMIN'
              ? 'bg-danger-subtle text-danger border border-danger-subtle'
              : 'bg-primary-subtle text-primary border border-primary-subtle'
            } px-2 py-1`}
        >
          {row.role === 'ADMIN' ? 'Admin' : 'Management'}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessorKey: 'id',
      cell: (row) => (
        <div className="d-flex align-items-center gap-1">
          <button
            type="button"
            className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1 py-1 px-2"
            onClick={() => handleOpenEdit(row)}
            title="Edit User Account"
          >
            <Edit2 size={13} />
            <span>Edit</span>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1 py-1 px-2"
            onClick={() => setDeleteTargetUser(row)}
            title="Delete User Account"
            disabled={row.username === 'admin'}
          >
            <Trash2 size={13} />
            <span>Delete</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Users & Role-Based Access Control (RBAC)"
        subtitle="Manage operators and system permissions. The application strictly supports Admin and Management roles."
        breadcrumbs={[
          { label: 'Settings', path: '/settings/company' },
          { label: 'Users & Roles' },
        ]}
        actions={
          <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleOpenAdd}>
            <Plus size={16} /> Create User Account
          </button>
        }
      />

      {/* Active User Accounts Table */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-white py-3 border-bottom d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <ShieldCheck size={18} className="text-primary" />
            <h6 className="mb-0 fw-bold">Active User Accounts</h6>
          </div>
          <span className="badge bg-secondary-subtle text-secondary">{users.length} Registered Accounts</span>
        </div>
        <div className="card-body p-0">
          <DataTable
            columns={columns}
            data={users}
            isLoading={loading}
            searchPlaceholder="Search users by name, username, email..."
            searchFilterKeys={['name', 'username', 'email', 'role', 'department']}
          />
        </div>
      </div>

      {/* Role Permission Cards */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-white py-3 border-bottom">
          <h6 className="mb-0 fw-bold">Application Roles & Permissions Overview</h6>
          <small className="text-muted">Strict 2-tier role hierarchy enforced throughout Mountain Enterprises BMS</small>
        </div>
        <div className="card-body p-4">
          <div className="row g-4">
            {roleDefinitions.map((rd) => {
              const Icon = rd.icon;
              return (
                <div key={rd.role} className="col-12 col-md-6">
                  <div className="card h-100 border rounded-3 p-3 bg-light bg-opacity-50">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <div className={`p-2 rounded ${rd.role === 'ADMIN' ? 'bg-danger text-white' : 'bg-primary text-white'}`}>
                        <Icon size={18} />
                      </div>
                      <div>
                        <div className="d-flex align-items-center gap-2">
                          <h6 className="mb-0 fw-bold">{rd.name}</h6>
                          <span className={`badge ${rd.badgeClass}`}>{rd.role}</span>
                        </div>
                        <small className="text-muted">{rd.desc}</small>
                      </div>
                    </div>

                    <hr className="my-2 opacity-25" />

                    <div className="mb-2">
                      <span className="fw-semibold small text-success d-flex align-items-center gap-1 mb-1">
                        <Check size={14} /> Permitted Capabilities:
                      </span>
                      <ul className="extra-small ps-3 mb-0 text-secondary" style={{ fontSize: '0.8rem', lineHeight: '1.5' }}>
                        {rd.access.map((acc, i) => (
                          <li key={i}>{acc}</li>
                        ))}
                      </ul>
                    </div>

                    {rd.restrictions.length > 0 && (
                      <div className="mt-2 pt-2 border-top">
                        <span className="fw-semibold small text-danger d-flex align-items-center gap-1 mb-1">
                          <X size={14} /> Role Constraints:
                        </span>
                        <ul className="extra-small ps-3 mb-0 text-muted" style={{ fontSize: '0.8rem', lineHeight: '1.5' }}>
                          {rd.restrictions.map((res, i) => (
                            <li key={i}>{res}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add / Edit User Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUserId ? 'Edit User Account' : 'Add New User Account'}
        maxWidth="600px"
      >
        <form onSubmit={handleSave}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Full Name *</label>
            <div className="input-group">
              <span className="input-group-text bg-light text-muted">
                <UserIcon size={15} />
              </span>
              <input
                type="text"
                className="form-control"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. M. John Bosco"
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Username *</label>
            <div className="input-group">
              <span className="input-group-text bg-light text-muted">@</span>
              <input
                type="text"
                className="form-control"
                required
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="e.g. admin or Manager"
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Password *</label>
            <div className="input-group">
              <span className="input-group-text bg-light text-muted">
                <Lock size={15} />
              </span>
              <input
                type="text"
                className="form-control"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="e.g. admin or Manager"
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Email Address *</label>
            <div className="input-group">
              <span className="input-group-text bg-light text-muted">
                <Mail size={15} />
              </span>
              <input
                type="email"
                className="form-control"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="e.g. user@mountainenterprises.com"
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Department</label>
            <div className="input-group">
              <span className="input-group-text bg-light text-muted">
                <Building size={15} />
              </span>
              <input
                type="text"
                className="form-control"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="e.g. Administration, Management"
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Assigned Role *</label>
            <select
              className="form-select"
              value={formData.role}
              onChange={(e) => {
                const r = e.target.value as UserRole;
                setFormData({
                  ...formData,
                  role: r,
                });
              }}
            >
              <option value="ADMIN">ADMIN - System Administrator (Full Read/Write Access)</option>
              <option value="MANAGEMENT">MANAGEMENT - Executive Oversight (View-Only)</option>
            </select>
            <small className="text-muted mt-1 d-block">
              {formData.role === 'ADMIN'
                ? 'Admin can create, edit, delete, and configure system and Gmail settings.'
                : 'Management is restricted to view-only access across dashboards, reports, and ledgers.'}
            </small>
          </div>

          <div className="d-flex justify-content-end gap-2 mt-4 pt-2 border-top">
            <button type="button" className="btn btn-outline-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary px-4" disabled={saving}>
              {saving ? 'Saving...' : editingUserId ? 'Update User Account' : 'Create User Account'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete User Confirmation Modal */}
      <Modal
        isOpen={!!deleteTargetUser}
        onClose={() => setDeleteTargetUser(null)}
        title="Confirm User Deletion"
        maxWidth="450px"
      >
        <div className="py-2">
          <p className="mb-2">Are you sure you want to permanently remove this user account?</p>
          <div className="p-3 bg-light rounded border mb-3">
            <div className="fw-bold text-dark">{deleteTargetUser?.name}</div>
            <div className="small text-muted">@{deleteTargetUser?.username} &bull; {deleteTargetUser?.email}</div>
            <span className="badge bg-danger-subtle text-danger border mt-1">{deleteTargetUser?.role}</span>
          </div>
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setDeleteTargetUser(null)}>
              Cancel
            </button>
            <button type="button" className="btn btn-sm btn-danger px-3" onClick={handleDeleteConfirm}>
              Yes, Delete User
            </button>
          </div>
        </div>
      </Modal>

      {/* Duplicate / Alert Modal */}
      <Modal
        isOpen={!!errorModalMessage}
        onClose={() => setErrorModalMessage(null)}
        title="Validation Alert"
        maxWidth="450px"
      >
        <div className="text-center py-3">
          <div className="badge bg-danger text-white rounded-pill px-3 py-2 mb-2 fs-6">
            Duplicate Entry
          </div>
          <p className="text-secondary small mt-2">{errorModalMessage}</p>
          <button
            type="button"
            className="btn btn-sm btn-primary px-4 mt-2"
            onClick={() => setErrorModalMessage(null)}
          >
            OK
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default UsersRolesPage;
