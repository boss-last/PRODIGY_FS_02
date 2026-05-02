import React, { useState, useEffect } from 'react';

const DEPARTMENTS = ['Engineering','Product','Design','Marketing','Sales','HR','Finance','Operations','Legal','Support'];
const STATUS_OPTS  = ['active','on_leave','terminated','probation'];
const EMP_TYPES    = ['full_time','part_time','contract','intern'];
const CURRENCIES   = ['XOF','USD','EUR','GBP','GHS','NGN'];

const EMPTY = {
  firstName: '', lastName: '', email: '', phone: '',
  department: '', position: '', salary: '', currency: 'XOF',
  startDate: '', status: 'active', employmentType: 'full_time',
  address: { street: '', city: '', country: "Côte d'Ivoire" },
  skills: '', notes: '',
};

function validate(f) {
  const e = {};
  if (!f.firstName.trim())  e.firstName  = 'Required';
  if (!f.lastName.trim())   e.lastName   = 'Required';
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Valid email required';
  if (!f.department)        e.department = 'Required';
  if (!f.position.trim())   e.position   = 'Required';
  if (!f.salary || isNaN(f.salary) || Number(f.salary) < 0) e.salary = 'Valid salary required';
  if (!f.startDate)         e.startDate  = 'Required';
  return e;
}

export default function EmployeeModal({ employee, onSave, onClose, loading }) {
  const isEdit = !!employee?._id;

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (employee) {
      setForm({
        ...EMPTY,
        ...employee,
        startDate: employee.startDate ? employee.startDate.slice(0, 10) : '',
        skills: Array.isArray(employee.skills) ? employee.skills.join(', ') : '',
        address: { ...EMPTY.address, ...(employee.address || {}) },
      });
    } else {
      setForm(EMPTY);
    }
  }, [employee]);

  const set = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    setErrors(e => ({ ...e, [key]: '' }));
  };

  const setAddr = (key, val) => setForm(f => ({ ...f, address: { ...f.address, [key]: val } }));

  const submit = (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const payload = {
      ...form,
      salary: Number(form.salary),
      skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
    };
    onSave(payload);
  };

  const f = (key) => ({
    value: form[key],
    onChange: e => set(key, e.target.value),
    className: errors[key] ? 'err' : '',
  });

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">{isEdit ? 'Edit Employee' : 'Add New Employee'}</div>
            <div className="modal-sub">{isEdit ? `Editing ${employee.firstName} ${employee.lastName}` : 'Fill in the details below'}</div>
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={submit}>
          {/* Personal Info */}
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink3)', marginBottom: '0.75rem' }}>Personal Information</div>
          <div className="form-grid">
            <div className="field">
              <label>First Name *</label>
              <input {...f('firstName')} placeholder="Aminata" />
              {errors.firstName && <span className="field-error">{errors.firstName}</span>}
            </div>
            <div className="field">
              <label>Last Name *</label>
              <input {...f('lastName')} placeholder="Koné" />
              {errors.lastName && <span className="field-error">{errors.lastName}</span>}
            </div>
            <div className="field">
              <label>Email *</label>
              <input {...f('email')} type="email" placeholder="email@company.com" />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>
            <div className="field">
              <label>Phone</label>
              <input {...f('phone')} placeholder="+225 07 00 11 22" />
            </div>

            {/* Employment */}
            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink3)', marginBottom: '-0.25rem' }} className="full">Employment Details</div>

            <div className="field">
              <label>Department *</label>
              <select {...f('department')}>
                <option value="">Select department</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              {errors.department && <span className="field-error">{errors.department}</span>}
            </div>
            <div className="field">
              <label>Position *</label>
              <input {...f('position')} placeholder="Senior Engineer" />
              {errors.position && <span className="field-error">{errors.position}</span>}
            </div>
            <div className="field">
              <label>Salary *</label>
              <input {...f('salary')} type="number" min="0" placeholder="1500000" />
              {errors.salary && <span className="field-error">{errors.salary}</span>}
            </div>
            <div className="field">
              <label>Currency</label>
              <select {...f('currency')}>
                {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Start Date *</label>
              <input {...f('startDate')} type="date" />
              {errors.startDate && <span className="field-error">{errors.startDate}</span>}
            </div>
            <div className="field">
              <label>Employment Type</label>
              <select {...f('employmentType')}>
                {EMP_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Status</label>
              <select {...f('status')}>
                {STATUS_OPTS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>

            {/* Address */}
            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink3)', marginBottom: '-0.25rem' }} className="full">Address</div>
            <div className="field">
              <label>City</label>
              <input value={form.address.city} onChange={e => setAddr('city', e.target.value)} placeholder="Abidjan" />
            </div>
            <div className="field">
              <label>Country</label>
              <input value={form.address.country} onChange={e => setAddr('country', e.target.value)} placeholder="Côte d'Ivoire" />
            </div>
            <div className="field full">
              <label>Street</label>
              <input value={form.address.street} onChange={e => setAddr('street', e.target.value)} placeholder="123 Rue du Commerce, Plateau" />
            </div>

            {/* Extra */}
            <div className="field full">
              <label>Skills (comma-separated)</label>
              <input {...f('skills')} placeholder="React, Node.js, MongoDB" />
            </div>
            <div className="field full">
              <label>Notes</label>
              <textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Internal notes about the employee..." />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Saving…</> : isEdit ? 'Save Changes' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
