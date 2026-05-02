import React from 'react';

export default function ConfirmDialog({ title, message, onConfirm, onCancel, danger }) {
  return (
    <div className="modal-overlay">
      <div className="modal modal-sm">
        <div className="modal-header">
          <div className="modal-title">{title}</div>
          <button className="close-btn" onClick={onCancel}>✕</button>
        </div>
        <div style={{ marginBottom: '1.5rem', color: 'var(--ink2)', fontSize: '0.9rem' }}>
          {message}
        </div>
        <div className="modal-footer" style={{ marginTop: 0, borderTop: 'none', paddingTop: 0 }}>
          <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
