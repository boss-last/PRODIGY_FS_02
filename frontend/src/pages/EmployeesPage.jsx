import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import EmployeeModal from '../components/employees/EmployeeModal';
import EmployeeDrawer from '../components/employees/EmployeeDrawer';
import ConfirmDialog from '../components/common/ConfirmDialog';

const DEPARTMENTS = ['Engineering','Product','Design','Marketing','Sales','HR','Finance','Operations','Legal','Support'];
const STATUS_OPTS  = ['active','on_leave','terminated','probation'];

export default function EmployeesPage() {
  const { canWrite, isAdmin } = useAuth();
  const toast = useToast();

  const [employees, setEmployees] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('-createdAt');

  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editEmp, setEditEmp] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10, sort });
      if (search) params.set('search', search);
      if (department) params.set('department', department);
      if (status) params.set('status', status);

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

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editEmp?._id) {
        await api.put(`/employees/${editEmp._id}`, payload);
        toast.success('Employee updated');
      } else {
        await api.post('/employees', payload);
        toast.success('Employee added');
      }
      setShowModal(false);
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/employees/${deleteTarget._id}`);
      toast.success('Employee deleted');
      setDeleteTarget(null);
      fetchEmployees();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1.15rem' }}>Employees</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink3)' }}>{pagination.total} records</div>
        </div>
        {canWrite && <button className="btn btn-primary" onClick={() => { setEditEmp(null); setShowModal(true); }}>+ Add Employee</button>}
      </div>

      <div className="toolbar">
        <input className="search-input" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="filter-select" value={department} onChange={e => setDepartment(e.target.value)}>
          <option value="">All Departments</option>
          {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select className="filter-select" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUS_OPTS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="table-card">
        {loading ? <div className="centered"><div className="spinner" /></div> : (
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Position</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map(emp => (
                <tr key={emp._id} onClick={() => setSelected(emp)}>
                  <td>{emp.firstName} {emp.lastName}</td>
                  <td>{emp.department}</td>
                  <td>{emp.position}</td>
                  <td><span className={`badge badge-${emp.status}`}>{emp.status}</span></td>
                  <td>
                    <button className="btn btn-sm btn-outline" onClick={(e) => { e.stopPropagation(); setEditEmp(emp); setShowModal(true); }}>Edit</button>
                    {isAdmin && <button className="btn btn-sm btn-danger" style={{ marginLeft: 5 }} onClick={(e) => { e.stopPropagation(); setDeleteTarget(emp); }}>Del</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && <EmployeeDrawer employee={selected} onClose={() => setSelected(null)} onEdit={() => { setEditEmp(selected); setShowModal(true); setSelected(null); }} onDelete={() => { setDeleteTarget(selected); setSelected(null); }} canWrite={canWrite} isAdmin={isAdmin} />}
      {showModal && <EmployeeModal employee={editEmp} onSave={handleSave} onClose={() => setShowModal(false)} loading={saving} />}
      {deleteTarget && <ConfirmDialog title="Delete" message={`Delete ${deleteTarget.firstName}?`} danger onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />}
    </div>
  );
}
