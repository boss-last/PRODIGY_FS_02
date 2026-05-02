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

  const F = ({ label, name, type = 'text', placeholder = '' }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
      <label style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink3)' }}>{label}</label>
      <input
        type={type}
        value={form[name]}
        onChange={e => set(name, e.target.value)}
        placeholder={placeholder}
        style={{ padding: '0.55rem 0.75rem', border: `1px solid ${errors[name] ? 'var(--danger)' : 'var(--border)'}`, borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', outline: 'none' }}
      />
      {errors[name] && <span style={{ fontSize: '0.72rem', color: 'var(--danger)' }}>{errors[name]}</span>}
    </div>
  );

  const Select = ({ label, name, options, labelFn = v => v }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
      <label style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink3)' }}>{label}</label>
      <select
        value={form[name]}
        onChange={e => set(name, e.target.value)}
        style={{ padding: '0.55rem 0.75rem', border: `1px solid ${errors[name] ? 'var(--danger)' : 'var(--border)'}`, borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', outline: 'none', background: 'white' }}
      >
        {name === 'department' && <option value="">— Sélectionner —</option>}
        {options.map(o => <option key={o} value={o}>{labelFn(o)}</option>)}
      </select>
      {errors[name] && <span style={{ fontSize: '0.72rem', color: 'var(--danger)' }}>{errors[name]}</span>}
    </div>
  );

  return (
    <div className="modal-overlay">
      {/* Modal container with fixed height and internal scroll */}
      <div style={{
        background: 'var(--surface)',
        borderRadius: 'var(--radius-lg)',
        width: '100%',
        maxWidth: 620,
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: 'var(--shadow-lg)',
        animation: 'slideUp 0.2s ease',
      }}>
        {/* Fixed Header */}
        <div style={{ padding: '1.5rem 1.75rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{isEdit ? 'Modifier l\'employé' : 'Ajouter un employé'}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--ink3)', marginTop: 2 }}>
              {isEdit ? `Modifier ${employee.firstName} ${employee.lastName}` : 'Remplissez les informations ci-dessous'}
            </div>
          </div>
          <button onClick={onClose} style={{ width: 32, height: 32, border: 'none', background: 'var(--bg)', borderRadius: '50%', cursor: 'pointer', fontSize: '1rem', color: 'var(--ink3)' }}>✕</button>
        </div>

        {/* Scrollable Body */}
        <div style={{ overflowY: 'auto', padding: '1.5rem 1.75rem', flex: 1 }}>
          <form id="emp-form" onSubmit={submit}>
            {/* Personal Info */}
            <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink3)', marginBottom: '0.75rem' }}>
              Informations personnelles
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <F label="Prénom *" name="firstName" placeholder="Aminata" />
              <F label="Nom de famille *" name="lastName" placeholder="Koné" />
              <F label="Email *" name="email" type="email" placeholder="email@company.com" />
              <F label="Téléphone" name="phone" placeholder="+225 07 00 11 22" />
            </div>

            {/* Employment */}
            <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink3)', marginBottom: '0.75rem' }}>
              Détails professionnels
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <Select label="Département *" name="department" options={DEPARTMENTS} />
              <F label="Poste *" name="position" placeholder="Senior Engineer" />
              <F label="Salaire *" name="salary" type="number" placeholder="1500000" />
              <Select label="Monnaie" name="currency" options={CURRENCIES} />
              <F label="Date de début *" name="startDate" type="date" />
              <Select label="Type de contrat" name="employmentType" options={EMP_TYPES} labelFn={v => v.replace('_', ' ')} />
              <Select label="Statut" name="status" options={STATUS_OPTS} labelFn={v => ({ active: 'Actif', on_leave: 'En congé', terminated: 'Terminé', probation: 'Période d\'essai' }[v])} />
            </div>

            {/* Address */}
            <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink3)', marginBottom: '0.75rem' }}>
              Adresse
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <label style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink3)' }}>Ville</label>
                <input value={form.address.city} onChange={e => setAddr('city', e.target.value)} placeholder="Abidjan" style={{ padding: '0.55rem 0.75rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <label style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink3)' }}>Pays</label>
                <input value={form.address.country} onChange={e => setAddr('country', e.target.value)} placeholder="Côte d'Ivoire" style={{ padding: '0.55rem 0.75rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', outline: 'none' }} />
              </div>
            </div>
          </form>
        </div>

        {/* Fixed Footer — always visible */}
        <div style={{ padding: '1rem 1.75rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', background: 'var(--surface)', flexShrink: 0, borderRadius: '0 0 var(--radius-lg) var(--radius-lg)' }}>
          <button type="button" onClick={onClose} style={{ padding: '0.6rem 1.25rem', border: '1px solid var(--border2)', borderRadius: 'var(--radius-sm)', background: 'white', cursor: 'pointer', fontWeight: 500 }}>
            Annuler
          </button>
          <button type="submit" form="emp-form" disabled={loading} style={{ padding: '0.6rem 1.5rem', border: 'none', borderRadius: 'var(--radius-sm)', background: 'var(--primary)', color: 'white', cursor: 'pointer', fontWeight: 600, opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Enregistrement...' : isEdit ? '✓ Sauvegarder' : '+ Ajouter'}
          </button>
        </div>
      </div>
    </div>
  );
}
