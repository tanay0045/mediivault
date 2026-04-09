import React, { useEffect, useState } from 'react';
import axios from 'axios';

const EMPTY = { name: '', age: '', gender: 'Male', blood_group: '', phone: '', address: '' };

export default function Patients({ toast }) {
  const [patients, setPatients] = useState([]);
  const [search, setSearch]     = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState(EMPTY);
  const [loading, setLoading]     = useState(true);

  const load = () => {
    setLoading(true);
    axios.get(`/api/patients?search=${search}`)
      .then(r => { setPatients(r.data); setLoading(false); })
      .catch(() => { toast('Failed to load patients', 'error'); setLoading(false); });
  };

  useEffect(() => { load(); }, [search]);

  const save = () => {
    if (!form.name || !form.phone) { toast('Name and Phone required', 'error'); return; }
    axios.post('/api/patients', form)
      .then(() => { toast('Patient added!'); setShowModal(false); setForm(EMPTY); load(); })
      .catch(() => toast('Save failed', 'error'));
  };

  const del = (id) => {
    if (!window.confirm('Delete this patient?')) return;
    axios.delete(`/api/patients/${id}`)
      .then(() => { toast('Patient deleted'); load(); })
      .catch(() => toast('Delete failed', 'error'));
  };

  const bloodGroupColor = (bg) => {
    const colors = { 'A+': '#3b82f6', 'A-': '#6366f1', 'B+': '#10b981', 'B-': '#0d9488',
                     'O+': '#f59e0b', 'O-': '#f97316', 'AB+': '#e63946', 'AB-': '#be185d' };
    return colors[bg] || '#6b7280';
  };

  return (
    <div>
      <div className="page-header">
        <h1>🧑‍⚕️ Patients</h1>
        <p>Manage patient records and their details</p>
      </div>

      <div className="table-card">
        <div className="table-card-header">
          <h5>All Patients ({patients.length})</h5>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              className="search-input"
              placeholder="Search name or blood group..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button className="btn-primary-custom" onClick={() => setShowModal(true)}>+ Add Patient</button>
          </div>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner"></div>Loading...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Blood Group</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.length === 0 ? (
                <tr><td colSpan="8" style={{ textAlign: 'center', color: '#6b7280' }}>No patients found</td></tr>
              ) : patients.map((p, i) => (
                <tr key={p.patient_id}>
                  <td>{i + 1}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%', background: '#eef1f8',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 600, fontSize: 12, color: '#0a1628'
                      }}>
                        {p.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <strong>{p.name}</strong>
                    </div>
                  </td>
                  <td>{p.age}</td>
                  <td>{p.gender}</td>
                  <td>
                    <span style={{
                      background: bloodGroupColor(p.blood_group) + '20',
                      color: bloodGroupColor(p.blood_group),
                      padding: '2px 10px', borderRadius: 999, fontWeight: 600, fontSize: 12
                    }}>
                      {p.blood_group}
                    </span>
                  </td>
                  <td>{p.phone}</td>
                  <td>{p.address || '—'}</td>
                  <td>
                    <button className="btn-danger-custom" onClick={() => del(p.patient_id)}>Delete</button>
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
            <h4>➕ Add Patient</h4>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-control" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="col-6">
                <label className="form-label">Age</label>
                <input type="number" className="form-control" value={form.age}
                  onChange={e => setForm({ ...form, age: e.target.value })} />
              </div>
              <div className="col-6">
                <label className="form-label">Gender</label>
                <select className="form-select" value={form.gender}
                  onChange={e => setForm({ ...form, gender: e.target.value })}>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
              <div className="col-6">
                <label className="form-label">Blood Group</label>
                <select className="form-select" value={form.blood_group}
                  onChange={e => setForm({ ...form, blood_group: e.target.value })}>
                  <option value="">Select</option>
                  {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
              <div className="col-6">
                <label className="form-label">Phone</label>
                <input type="text" className="form-control" value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label">Address</label>
                <input type="text" className="form-control" value={form.address}
                  onChange={e => setForm({ ...form, address: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', justifyContent: 'flex-end' }}>
              <button className="btn-danger-custom" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary-custom" onClick={save}>Add Patient</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
