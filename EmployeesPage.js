import React, { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import EmployeeModal from '../../components/employees/EmployeeModal';
import EmployeeDrawer from '../../components/employees/EmployeeDrawer';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const DEPARTMENTS = ['Engineering','Product','Design','Marketing','Sales','HR','Finance','Operations','Legal','Support'];
const STATUS_OPTS  = ['active','on_leave','terminated','probation'];

const STATUS_LABELS = { active: 'Active', on_leave: 'On Leave', terminated: 'Terminated', probation: 'Probation' };

const initials = (e) => `${e.firstName?.[0] || ''}${e.lastName?.[0] || ''}`.toUpperCase();

const DEPT_COLORS = {
  Engineering: '#1a6b45', Product: '#7c3aed', Design: '#db2777',
  Marketing: '#ea580c', Sales: '#0284c7', HR: '#0891b2',
  Finance: '#65a30d', Operations: '#9f1239', Legal: '#1d4ed8', Support: '#6b7280',
};

const fmtSalary = (n, cur = 'XOF') =>
  new Intl.NumberFormat('fr-CI', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n);

export default function EmployeesPage() {
  const { canWrite, isAdmin } = useAuth();
  const toast = useToast();

  const [employees, setEmployees] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Filters
  const [search, setSearch]         = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus]         = useState('');
  const [page, setPage]             = useState(1);
  const [sort, setSort]             = useState('-createdAt');

  // UI State
  const [selected, setSelected]     = useState(null);
  const [showModal, setShowModal]   = useState(false);
  const [editEmp, setEditEmp]       = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10, sort });
      if (search)     params.set('search', search);
      if (department) params.set('department', department);
      if (status)     params.set('status', status);

      const { data } = await api.get(`/employees?${params}`);
      setEmployees(data.data);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load employees.');
    } finally {
      setLoading(false);
    }
  }, [page, search, department, status, sort]); // eslint-disable-line

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  // Debounce search
  useEffect(() => { setPage(1); }, [search, department, status]);

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editEmp?._id) {
        const { data } = await api.put(`/employees/${editEmp._id}`, payload);
        toast.success('Employee updated successfully.');
        setSelected(data.data);
      } else {
        await api.post('/employees', payload);
        toast.success('Employee added successfully.');
      }
      setShowModal(false);
      setEditEmp(null);
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/employees/${deleteTarget._id}`);
      toast.success(`${deleteTarget.firstName} ${deleteTarget.lastName} deleted.`);
      setDeleteTarget(null);
      setSelected(null);
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.');
    }
  };

  const openCreate = () => { setEditEmp(null); setShowModal(true); };
  const openEdit   = (emp) => { setEditEmp(emp); setShowModal(true); };

  const toggleSort = (field) => setSort(s => s === field ? `-${field}` : field);
  const SortArrow = ({ field }) => {
    if (sort === field) return <span style={{ marginLeft: 3 }}>↑</span>;
    if (sort === `-${field}`) return <span style={{ marginLeft: 3 }}>↓</span>;
    return <span style={{ marginLeft: 3, opacity: 0.3 }}>↕</span>;
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1.15rem' }}>Employees</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink3)', marginTop: 2 }}>
            {pagination.total} record{pagination.total !== 1 ? 's' : ''} total
          </div>
        </div>
        {canWrite && (
          <button className="btn btn-primary" onClick={openCreate}>
            + Add Employee
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search by name, email, position, ID…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="filter-select" value={department} onChange={e => setDepartment(e.target.value)}>
          <option value="">All Departments</option>
          {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select className="filter-select" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUS_OPTS.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
        {(search || department || status) && (
          <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setDepartment(''); setStatus(''); }}>
            ✕ Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="table-card">
        {loading ? (
          <div className="centered" style={{ minHeight: 280 }}>
            <div className="spinner spinner-lg" />
          </div>
        ) : employees.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <div className="empty-title">No employees found</div>
            <div className="empty-sub">Try adjusting your filters or add a new employee.</div>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th onClick={() => toggleSort('firstName')}>Employee <SortArrow field="firstName" /></th>
                <th onClick={() => toggleSort('department')}>Department <SortArrow field="department" /></th>
                <th onClick={() => toggleSort('position')}>Position <SortArrow field="position" /></th>
                <th onClick={() => toggleSort('salary')}>Salary <SortArrow field="salary" /></th>
                <th>Status</th>
                <th onClick={() => toggleSort('startDate')}>Start Date <SortArrow field="startDate" /></th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {employees.map(emp => {
                const color = DEPT_COLORS[emp.department] || '#1a6b45';
                return (
                  <tr key={emp._id} style={{ cursor: 'pointer' }} onClick={() => setSelected(emp)}>
                    <td>
                      <div className="emp-cell">
                        <div
                          className="avatar"
                          style={{ background: color, borderRadius: 8 }}
                        >
                          {initials(emp)}
                        </div>
                        <div>
                          <div className="emp-name">{emp.firstName} {emp.lastName}</div>
                          <div className="emp-id">{emp.employeeId}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="dept-tag" style={{ background: `${color}18`, color }}>{emp.department}</span>
                    </td>
                    <td style={{ color: 'var(--ink2)', fontSize: '0.85rem' }}>{emp.position}</td>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: '0.82rem' }}>
                      {fmtSalary(emp.salary, emp.currency)}
                    </td>
                    <td><span className={`badge badge-${emp.status}`}>{STATUS_LABELS[emp.status]}</span></td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--ink3)' }}>
                      {new Date(emp.startDate).toLocaleDateString('fr-CI')}
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: '0.3rem' }}>
                        {canWrite && (
                          <button
                            className="btn btn-ghost btn-icon btn-sm"
                            title="Edit"
                            onClick={() => openEdit(emp)}
                          >✏</button>
                        )}
                        {isAdmin && (
                          <button
                            className="btn btn-ghost btn-icon btn-sm"
                            title="Delete"
                            style={{ color: 'var(--danger)' }}
                            onClick={() => setDeleteTarget(emp)}
                          >🗑</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {!loading && employees.length > 0 && (
          <div className="pagination">
            <div className="page-info">
              Showing {(pagination.page - 1) * 10 + 1}–{Math.min(pagination.page * 10, pagination.total)} of {pagination.total}
            </div>
            <div className="page-buttons">
              <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>←</button>
              {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === pagination.pages || Math.abs(p - page) <= 1)
                .map((p, idx, arr) => (
                  <React.Fragment key={p}>
                    {idx > 0 && arr[idx - 1] !== p - 1 && <span style={{ padding: '0 4px', color: 'var(--ink3)' }}>…</span>}
                    <button className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                  </React.Fragment>
                ))}
              <button className="page-btn" disabled={page === pagination.pages} onClick={() => setPage(p => p + 1)}>→</button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Drawer */}
      {selected && (
        <EmployeeDrawer
          employee={selected}
          onClose={() => setSelected(null)}
          onEdit={() => { openEdit(selected); setSelected(null); }}
          onDelete={() => { setDeleteTarget(selected); setSelected(null); }}
          canWrite={canWrite}
          isAdmin={isAdmin}
        />
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <EmployeeModal
          employee={editEmp}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditEmp(null); }}
          loading={saving}
        />
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <ConfirmDialog
          title="Delete Employee"
          message={`Are you sure you want to permanently delete ${deleteTarget.firstName} ${deleteTarget.lastName}? This action cannot be undone.`}
          danger
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
