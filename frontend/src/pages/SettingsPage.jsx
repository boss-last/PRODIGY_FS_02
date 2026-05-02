import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useToast } from '../context/ToastContext';

export default function SettingsPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    // In a real app we'd have a route to get users. Here we'll just mock it.
    // Assuming backend has no GET /api/auth/users route created yet, we can't show a list.
    // I will just show a form to register a new user.
    setLoading(false);
  }, []);

  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'viewer' });
  const [creating, setCreating] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/auth/register', form);
      toast.success('User created successfully');
      setForm({ name: '', email: '', password: '', role: 'viewer' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create user');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 className="page-title">Settings</h1>
        <p className="page-sub">System administration and user management.</p>
      </div>

      <div className="chart-card" style={{ maxWidth: 500 }}>
        <div className="chart-title">Create System User</div>
        <form onSubmit={handleSubmit} className="field">
          <label>Full Name</label>
          <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} style={{ marginBottom: '1rem' }} />
          
          <label>Email</label>
          <input required type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} style={{ marginBottom: '1rem' }} />
          
          <label>Password</label>
          <input required type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} style={{ marginBottom: '1rem' }} />
          
          <label>Role</label>
          <select value={form.role} onChange={e => setForm({...form, role: e.target.value})} style={{ marginBottom: '1.5rem' }}>
            <option value="viewer">Viewer (Read Only)</option>
            <option value="hr">HR (Write Employees)</option>
            <option value="admin">Admin (Full Access)</option>
          </select>

          <button type="submit" className="btn btn-primary" disabled={creating}>
            {creating ? 'Creating...' : 'Create User'}
          </button>
        </form>
      </div>
    </div>
  );
}
