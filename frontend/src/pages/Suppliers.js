import React, { useEffect, useState } from 'react';
import axios from 'axios';

const EMPTY = { name: '', contact_person: '', phone: '', email: '', address: '' };

export default function Suppliers({ toast }) {
  const [suppliers, setSuppliers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState(EMPTY);
  const [loading, setLoading]     = useState(true);

  const load = () => {
    setLoading(true);
    axios.get('/api/suppliers')
      .then(r => { setSuppliers(r.data); setLoading(false); })
      .catch(() => { toast('Failed to load suppliers', 'error'); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const save = () => {
    if (!form.name || !form.phone) { toast('Name and Phone are required', 'error'); return; }
    axios.post('/api/suppliers', form)
      .then(() => { toast('Supplier added!'); setShowModal(false); setForm(EMPTY); load(); })
      .catch(() => toast('Save failed', 'error'));
  };

  const del = (id) => {
    if (!window.confirm('Delete this supplier?')) return;
    axios.delete(`/api/suppliers/${id}`)
      .then(() => { toast('Supplier deleted'); load(); })
      .catch(() => toast('Delete failed', 'error'));
  };

  return (
    <div>
      <div className="page-header">
        <h1>🏭 Suppliers</h1>
        <p>Manage your medicine suppliers and vendor contacts</p>
      </div>

      <div className="table-card">
        <div className="table-card-header">
          <h5>All Suppliers ({suppliers.length})</h5>
          <button className="btn-primary-custom" onClick={() => setShowModal(true)}>+ Add Supplier</button>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner"></div>Loading...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Company Name</th>
                <th>Contact Person</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', color: '#6b7280' }}>No suppliers found</td></tr>
              ) : suppliers.map((s, i) => (
                <tr key={s.supplier_id}>
                  <td>{i + 1}</td>
                  <td><strong>{s.name}</strong></td>
                  <td>{s.contact_person || '—'}</td>
                  <td>{s.phone}</td>
                  <td style={{ color: '#00b4d8' }}>{s.email || '—'}</td>
                  <td>{s.address || '—'}</td>
                  <td>
                    <button className="btn-danger-custom" onClick={() => del(s.supplier_id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h4>➕ Add Supplier</h4>
            <div className="row g-3">
              {[
                { label: 'Company Name', key: 'name', full: true },
                { label: 'Contact Person', key: 'contact_person' },
                { label: 'Phone', key: 'phone' },
                { label: 'Email', key: 'email', full: true },
                { label: 'Address', key: 'address', full: true },
              ].map(f => (
                <div className={`col-${f.full ? '12' : '6'}`} key={f.key}>
                  <label className="form-label">{f.label}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form[f.key]}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', justifyContent: 'flex-end' }}>
              <button className="btn-danger-custom" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary-custom" onClick={save}>Add Supplier</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
