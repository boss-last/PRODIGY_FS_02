import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const PIE_COLORS = ['#1a6b45','#e8822a','#2563eb','#dc2626','#d97706','#7c3aed','#db2777','#0891b2'];

const DEPT_COLORS = {
  Engineering: '#1a6b45', Product: '#7c3aed', Design: '#db2777',
  Marketing: '#ea580c', Sales: '#0284c7', HR: '#0891b2',
  Finance: '#65a30d', Operations: '#9f1239', Legal: '#1d4ed8', Support: '#6b7280',
};

const STATUS_LABELS = { active: 'Active', on_leave: 'On Leave', terminated: 'Terminated', probation: 'Probation' };

const fmtSalary = (n) =>
  new Intl.NumberFormat('fr-CI', { style: 'currency', currency: 'XOF', maximumFractionDigits: 0 }).format(n);

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentEmployees, setRecentEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/employees/stats'),
      api.get('/employees?limit=5&sort=-createdAt'),
    ]).then(([statsRes, empRes]) => {
      setStats(statsRes.data.data);
      setRecentEmployees(empRes.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  if (loading) {
    return <div className="centered" style={{ minHeight: 400 }}><div className="spinner spinner-lg" /></div>;
  }

  const deptData = (stats?.byDepartment || []).map(d => ({ name: d._id, value: d.count }));
  const statusData = (stats?.byStatus || []).map(s => ({
    name: STATUS_LABELS[s._id] || s._id, value: s.count
  }));

  return (
    <div>
      {/* Greeting */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{greeting}, {user?.name?.split(' ')[0]} 👋</h1>
        <p style={{ color: 'var(--ink3)', fontSize: '0.875rem', marginTop: 3 }}>
          Here's your workforce overview for {new Date().toLocaleDateString('en-CI', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-icon si-green">👥</div>
          <div className="stat-value">{stats?.total ?? 0}</div>
          <div className="stat-label">Total Employees</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon si-green">✅</div>
          <div className="stat-value">{stats?.active ?? 0}</div>
          <div className="stat-label">Active</div>
          <div className="stat-sub">{stats?.total ? Math.round((stats.active / stats.total) * 100) : 0}% of workforce</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon si-orange">💰</div>
          <div className="stat-value" style={{ fontSize: '1.15rem' }}>{fmtSalary(stats?.avgSalary ?? 0)}</div>
          <div className="stat-label">Avg. Salary</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon si-warn">🏢</div>
          <div className="stat-value">{stats?.byDepartment?.length ?? 0}</div>
          <div className="stat-label">Departments</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon si-blue">📋</div>
          <div className="stat-value">{stats?.inactive ?? 0}</div>
          <div className="stat-label">Inactive</div>
          <div className="stat-sub">On leave, terminated</div>
        </div>
      </div>

      {/* Charts */}
      <div className="chart-grid">
        <div className="chart-card">
          <div className="chart-title">Headcount by Department</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={deptData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fill: '#a8a49c' }}
                axisLine={false}
                tickLine={false}
                angle={-30}
                textAnchor="end"
                height={50}
              />
              <YAxis tick={{ fontSize: 10, fill: '#a8a49c' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #e8e6df', borderRadius: 8, fontSize: 12 }}
                cursor={{ fill: '#f5f4f0' }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {deptData.map((entry, i) => (
                  <Cell key={i} fill={DEPT_COLORS[entry.name] || PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-title">Status Distribution</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {statusData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e8e6df', borderRadius: 8, fontSize: 12 }} />
              <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Employees */}
      <div className="chart-card" style={{ marginBottom: 0 }}>
        <div className="chart-title">Recently Added Employees</div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Employee', 'Department', 'Position', 'Status', 'Date Added'].map(h => (
                <th key={h} style={{ padding: '0.5rem 0.75rem', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--ink3)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recentEmployees.map(emp => {
              const color = DEPT_COLORS[emp.department] || '#1a6b45';
              return (
                <tr key={emp._id}>
                  <td style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <div className="avatar" style={{ width: 28, height: 28, fontSize: 11, background: color, borderRadius: 7 }}>
                        {`${emp.firstName?.[0]}${emp.lastName?.[0]}`.toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{emp.firstName} {emp.lastName}</span>
                    </div>
                  </td>
                  <td style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border)' }}>
                    <span className="dept-tag" style={{ background: `${color}18`, color }}>{emp.department}</span>
                  </td>
                  <td style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border)', fontSize: '0.82rem', color: 'var(--ink2)' }}>{emp.position}</td>
                  <td style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border)' }}>
                    <span className={`badge badge-${emp.status}`}>
                      {{ active: 'Active', on_leave: 'On Leave', terminated: 'Terminated', probation: 'Probation' }[emp.status]}
                    </span>
                  </td>
                  <td style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border)', fontSize: '0.78rem', color: 'var(--ink3)' }}>
                    {new Date(emp.createdAt).toLocaleDateString('fr-CI')}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
