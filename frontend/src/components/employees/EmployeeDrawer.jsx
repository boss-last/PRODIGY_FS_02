import React from 'react';

export default function EmployeeDrawer({ employee, onClose, onEdit, onDelete, canWrite, isAdmin }) {
  if (!employee) return null;

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <div className="drawer">
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="avatar avatar-green" style={{ width: 40, height: 40, fontSize: '1rem' }}>
              {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{employee.firstName} {employee.lastName}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink3)', fontFamily: 'var(--mono)' }}>{employee.employeeId}</div>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="drawer-body">
          <div className="section-title" style={{ marginTop: 0 }}>Employment Info</div>
          <div className="detail-row">
            <span className="detail-key">Department</span>
            <span className="detail-val dept-tag" style={{ background: '#e8f4ee', color: '#1a6b45', border: 'none', padding: '0.2rem 0.5rem' }}>{employee.department}</span>
          </div>
          <div className="detail-row">
            <span className="detail-key">Position</span>
            <span className="detail-val">{employee.position}</span>
          </div>
          <div className="detail-row">
            <span className="detail-key">Status</span>
            <span className={`badge badge-${employee.status}`}>
              {{ active: 'Active', on_leave: 'On Leave', terminated: 'Terminated', probation: 'Probation' }[employee.status]}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-key">Start Date</span>
            <span className="detail-val">{new Date(employee.startDate).toLocaleDateString('en-US', { dateStyle: 'medium' })}</span>
          </div>
          <div className="detail-row">
            <span className="detail-key">Type</span>
            <span className="detail-val" style={{ textTransform: 'capitalize' }}>{employee.employmentType.replace('_', ' ')}</span>
          </div>
          {canWrite && (
            <div className="detail-row">
              <span className="detail-key">Salary</span>
              <span className="detail-val detail-mono">{new Intl.NumberFormat('fr-CI', { style: 'currency', currency: employee.currency, maximumFractionDigits: 0 }).format(employee.salary)}</span>
            </div>
          )}

          <div className="section-title">Contact Info</div>
          <div className="detail-row">
            <span className="detail-key">Email</span>
            <span className="detail-val">{employee.email}</span>
          </div>
          <div className="detail-row">
            <span className="detail-key">Phone</span>
            <span className="detail-val">{employee.phone || '-'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-key">Location</span>
            <span className="detail-val">
              {[employee.address?.city, employee.address?.country].filter(Boolean).join(', ') || '-'}
            </span>
          </div>

          {(employee.skills && employee.skills.length > 0) && (
            <>
              <div className="section-title">Skills</div>
              <div>
                {employee.skills.map(s => <span key={s} className="skill-chip">{s}</span>)}
              </div>
            </>
          )}

          {employee.notes && canWrite && (
            <>
              <div className="section-title">Internal Notes</div>
              <p style={{ fontSize: '0.85rem', color: 'var(--ink2)', background: 'var(--surface2)', padding: '0.75rem', borderRadius: '8px' }}>
                {employee.notes}
              </p>
            </>
          )}

          <div style={{ marginTop: '2.5rem', display: 'flex', gap: '0.5rem' }}>
            {canWrite && <button className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }} onClick={onEdit}>Edit Details</button>}
            {isAdmin && <button className="btn btn-danger" style={{ flex: 1, justifyContent: 'center' }} onClick={onDelete}>Delete Employee</button>}
          </div>
        </div>
      </div>
    </>
  );
}
