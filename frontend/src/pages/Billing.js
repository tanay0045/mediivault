import React, { useEffect, useState } from 'react';
import axios from 'axios';

const EMPTY_PATIENT = { name: '', age: '', gender: 'Male', blood_group: '', phone: '', address: '' };

export default function Billing({ toast }) {
  const [orders, setOrders]       = useState([]);
  const [patients, setPatients]   = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [expanded, setExpanded]   = useState(null);
  const [saving, setSaving]       = useState(false);

  // Bill form state
  const [patientMode, setPatientMode] = useState('existing'); // 'existing' | 'new'
  const [selectedPatient, setSelectedPatient] = useState('');
  const [newPatient, setNewPatient] = useState(EMPTY_PATIENT);
  const [items, setItems] = useState([{ medicine_id: '', quantity: 1, unit_price: 0 }]);

  const load = () => {
    setLoading(true);
    Promise.all([
      axios.get('/api/orders'),
      axios.get('/api/patients'),
      axios.get('/api/medicines'),
    ]).then(([o, p, m]) => {
      setOrders(o.data);
      setPatients(p.data);
      setMedicines(m.data);
      setLoading(false);
    }).catch(() => { toast('Failed to load data', 'error'); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const openModal = () => {
    setPatientMode('existing');
    setSelectedPatient('');
    setNewPatient(EMPTY_PATIENT);
    setItems([{ medicine_id: '', quantity: 1, unit_price: 0 }]);
    setShowModal(true);
  };

  const addItem    = () => setItems([...items, { medicine_id: '', quantity: 1, unit_price: 0 }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));

  const updateItem = (i, field, value) => {
    const copy = [...items];
    copy[i][field] = value;
    if (field === 'medicine_id') {
      const med = medicines.find(m => m.medicine_id === parseInt(value));
      if (med) copy[i].unit_price = med.price;
    }
    setItems(copy);
  };

  const total = items.reduce((s, it) =>
    s + (parseFloat(it.unit_price) || 0) * (parseInt(it.quantity) || 0), 0);

  const handleBill = async () => {
    if (items.some(it => !it.medicine_id)) {
      toast('Select medicine for all items', 'error'); return;
    }

    setSaving(true);
    try {
      let patientId = selectedPatient;

      // Create new patient if needed
      if (patientMode === 'new') {
        if (!newPatient.name || !newPatient.phone) {
          toast('Patient name and phone are required', 'error');
          setSaving(false); return;
        }
        const res = await axios.post('/api/patients', newPatient);
        patientId = res.data.patient_id;
      } else {
        if (!patientId) { toast('Select a patient', 'error'); setSaving(false); return; }
      }

      // Create order
      await axios.post('/api/orders', {
        patient_id: patientId,
        total_amount: total,
        items,
      });

      toast('Bill created successfully!');
      setShowModal(false);
      load();
    } catch {
      toast('Failed to create bill', 'error');
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = (id, status) => {
    axios.put(`/api/orders/${id}/status`, { status })
      .then(() => { toast(`Status → ${status}`); load(); })
      .catch(() => toast('Update failed', 'error'));
  };

  return (
    <div>
      <div className="page-header">
        <h1>🧾 Billing</h1>
        <p>Create bills and manage patient orders in one place</p>
      </div>

      <div className="table-card">
        <div className="table-card-header">
          <h5>All Bills / Orders ({orders.length})</h5>
          <button className="btn-primary-custom" onClick={openModal}>+ New Bill</button>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner"></div>Loading...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Bill #</th>
                <th>Patient</th>
                <th>Date</th>
                <th>Total (₹)</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', color: '#6b7280' }}>No bills yet</td></tr>
              ) : orders.map(o => (
                <React.Fragment key={o.order_id}>
                  <tr>
                    <td><strong>#ORD-{String(o.order_id).padStart(3, '0')}</strong></td>
                    <td>{o.patient_name || 'Unknown'}</td>
                    <td>{new Date(o.order_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })}</td>
                    <td>₹{parseFloat(o.total_amount).toFixed(2)}</td>
                    <td>
                      <span className={`badge-status badge-${o.status?.toLowerCase()}`}>{o.status}</span>
                    </td>
                    <td style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      <button className="btn-edit-custom"
                        onClick={() => setExpanded(expanded === o.order_id ? null : o.order_id)}>
                        {expanded === o.order_id ? 'Hide' : 'Details'}
                      </button>
                      {o.status === 'Pending' && (<>
                        <button className="btn-primary-custom"
                          style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                          onClick={() => updateStatus(o.order_id, 'Completed')}>Complete</button>
                        <button className="btn-danger-custom"
                          onClick={() => updateStatus(o.order_id, 'Cancelled')}>Cancel</button>
                      </>)}
                    </td>
                  </tr>
                  {expanded === o.order_id && o.items && (
                    <tr>
                      <td colSpan="6" style={{ background: '#f8fbff', padding: '0.75rem 1.25rem' }}>
                        <strong style={{ fontSize: 13, color: '#0a1628' }}>Items:</strong>
                        <table style={{ width: '100%', marginTop: 8, fontSize: 13 }}>
                          <thead>
                            <tr>
                              <th style={{ textAlign: 'left', color: '#6b7280', padding: '4px 8px' }}>Medicine</th>
                              <th style={{ textAlign: 'left', color: '#6b7280', padding: '4px 8px' }}>Qty</th>
                              <th style={{ textAlign: 'left', color: '#6b7280', padding: '4px 8px' }}>Unit Price</th>
                              <th style={{ textAlign: 'left', color: '#6b7280', padding: '4px 8px' }}>Subtotal</th>
                            </tr>
                          </thead>
                          <tbody>
                            {o.items.filter(it => it.medicine).map((it, i) => (
                              <tr key={i}>
                                <td style={{ padding: '3px 8px' }}>{it.medicine}</td>
                                <td style={{ padding: '3px 8px' }}>{it.quantity}</td>
                                <td style={{ padding: '3px 8px' }}>₹{parseFloat(it.price).toFixed(2)}</td>
                                <td style={{ padding: '3px 8px' }}>₹{(it.quantity * it.price).toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── BILL MODAL ──────────────────── */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" style={{ maxWidth: 640 }} onClick={e => e.stopPropagation()}>
            <h4>🧾 Create New Bill</h4>

            {/* Patient toggle */}
            <div className="patient-toggle-row">
              <button
                className={`toggle-btn ${patientMode === 'existing' ? 'active' : ''}`}
                onClick={() => setPatientMode('existing')}>
                👤 Existing Patient
              </button>
              <button
                className={`toggle-btn ${patientMode === 'new' ? 'active' : ''}`}
                onClick={() => setPatientMode('new')}>
                ➕ New Patient
              </button>
            </div>

            {patientMode === 'existing' ? (
              <div className="mb-3">
                <label className="form-label">Select Patient</label>
                <select className="form-select" value={selectedPatient}
                  onChange={e => setSelectedPatient(e.target.value)}>
                  <option value="">— Choose Patient —</option>
                  {patients.map(p => (
                    <option key={p.patient_id} value={p.patient_id}>
                      {p.name} — {p.phone}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="new-patient-form">
                <div className="np-grid">
                  <div>
                    <label className="form-label">Full Name *</label>
                    <input className="form-control" value={newPatient.name}
                      onChange={e => setNewPatient({ ...newPatient, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">Phone *</label>
                    <input className="form-control" value={newPatient.phone}
                      onChange={e => setNewPatient({ ...newPatient, phone: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">Age</label>
                    <input type="number" className="form-control" value={newPatient.age}
                      onChange={e => setNewPatient({ ...newPatient, age: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">Gender</label>
                    <select className="form-select" value={newPatient.gender}
                      onChange={e => setNewPatient({ ...newPatient, gender: e.target.value })}>
                      <option>Male</option><option>Female</option><option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Blood Group</label>
                    <select className="form-select" value={newPatient.blood_group}
                      onChange={e => setNewPatient({ ...newPatient, blood_group: e.target.value })}>
                      <option value="">Select</option>
                      {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Address</label>
                    <input className="form-control" value={newPatient.address}
                      onChange={e => setNewPatient({ ...newPatient, address: e.target.value })} />
                  </div>
                </div>
              </div>
            )}

            {/* Divider */}
            <div className="bill-section-label">💊 Medicines</div>

            {items.map((item, i) => (
              <div key={i} className="bill-item-row">
                <select className="form-select" value={item.medicine_id}
                  onChange={e => updateItem(i, 'medicine_id', e.target.value)}>
                  <option value="">— Select Medicine —</option>
                  {medicines.map(m => (
                    <option key={m.medicine_id} value={m.medicine_id}>
                      {m.name} (Stock: {m.stock_quantity})
                    </option>
                  ))}
                </select>
                <input type="number" className="form-control" placeholder="Qty" min="1"
                  value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} />
                <input type="number" className="form-control" placeholder="₹ Price"
                  value={item.unit_price} onChange={e => updateItem(i, 'unit_price', e.target.value)} />
                <button className="bill-remove-btn" onClick={() => removeItem(i)}>✕</button>
              </div>
            ))}

            <button className="btn-edit-custom" style={{ marginBottom: '1rem' }} onClick={addItem}>
              + Add Medicine
            </button>

            {/* Total */}
            <div className="bill-total-row">
              <span>Total Amount</span>
              <span className="bill-total-amount">₹{total.toFixed(2)}</span>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button className="btn-danger-custom" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary-custom" onClick={handleBill} disabled={saving}>
                {saving ? 'Creating…' : '🧾 Create Bill'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
