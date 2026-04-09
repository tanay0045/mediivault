import React, { useEffect, useState } from 'react';
import axios from 'axios';

const EMPTY = { name: '', category: '', price: '', stock_quantity: '', expiry_date: '', supplier_id: '' };

export default function Medicines({ toast }) {
  const [medicines, setMedicines]   = useState([]);
  const [suppliers, setSuppliers]   = useState([]);
  const [search, setSearch]         = useState('');
  const [showModal, setShowModal]   = useState(false);
  const [editItem, setEditItem]     = useState(null);
  const [form, setForm]             = useState(EMPTY);
  const [loading, setLoading]       = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([
      axios.get(`/api/medicines?search=${search}`),
      axios.get('/api/suppliers')
    ]).then(([m, s]) => {
      setMedicines(m.data);
      setSuppliers(s.data);
      setLoading(false);
    }).catch(() => { toast('Failed to load medicines', 'error'); setLoading(false); });
  };

  useEffect(() => { load(); }, [search]);

  const openAdd  = () => { setForm(EMPTY); setEditItem(null); setShowModal(true); };
  const openEdit = (item) => {
    setForm({ ...item, expiry_date: item.expiry_date ? item.expiry_date.split('T')[0] : '' });
    setEditItem(item);
    setShowModal(true);
  };

  const save = () => {
    if (!form.name || !form.price || !form.stock_quantity) {
      toast('Name, Price, Stock are required', 'error'); return;
    }
    const req = editItem
      ? axios.put(`/api/medicines/${editItem.medicine_id}`, form)
      : axios.post('/api/medicines', form);
    req.then(() => {
      toast(editItem ? 'Medicine updated!' : 'Medicine added!');
      setShowModal(false); load();
    }).catch(() => toast('Save failed', 'error'));
  };

  const del = (id) => {
    if (!window.confirm('Delete this medicine?')) return;
    axios.delete(`/api/medicines/${id}`)
      .then(() => { toast('Medicine deleted'); load(); })
      .catch(() => toast('Delete failed', 'error'));
  };

  return (
    <div>
      <div className="page-header">
        <h1>💊 Medicines</h1>
        <p>Manage your medicine inventory — add, edit, delete, and track stock</p>
      </div>

      <div className="table-card">
        <div className="table-card-header">
          <h5>All Medicines</h5>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <input
              className="search-input"
              placeholder="Search name or category..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button className="btn-primary-custom" onClick={openAdd}>+ Add Medicine</button>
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
                <th>Category</th>
                <th>Price (₹)</th>
                <th>Stock</th>
                <th>Expiry</th>
                <th>Supplier</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {medicines.length === 0 ? (
                <tr><td colSpan="9" style={{ textAlign: 'center', color: '#6b7280' }}>No medicines found</td></tr>
              ) : medicines.map((m, i) => (
                <tr key={m.medicine_id} className={m.stock_quantity < 20 ? 'low-stock-row' : ''}>
                  <td>{i + 1}</td>
                  <td><strong>{m.name}</strong></td>
                  <td>{m.category}</td>
                  <td>₹{parseFloat(m.price).toFixed(2)}</td>
                  <td>{m.stock_quantity}</td>
                  <td>{m.expiry_date ? m.expiry_date.split('T')[0] : '—'}</td>
                  <td>{m.supplier_name || '—'}</td>
                  <td>
                    <span className={`badge-status ${m.stock_quantity < 20 ? 'badge-lowstock' : 'badge-ok'}`}>
                      {m.stock_quantity < 20 ? 'Low Stock' : 'In Stock'}
                    </span>
                  </td>
                  <td>
                    <button className="btn-edit-custom" onClick={() => openEdit(m)}>Edit</button>
                    <button className="btn-danger-custom" onClick={() => del(m.medicine_id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h4>{editItem ? '✏️ Edit Medicine' : '➕ Add Medicine'}</h4>
            <div className="row g-3">
              {[
                { label: 'Medicine Name', key: 'name', type: 'text', full: true },
                { label: 'Category', key: 'category', type: 'text' },
                { label: 'Price (₹)', key: 'price', type: 'number' },
                { label: 'Stock Quantity', key: 'stock_quantity', type: 'number' },
                { label: 'Expiry Date', key: 'expiry_date', type: 'date' },
              ].map(f => (
                <div className={`col-${f.full ? '12' : '6'}`} key={f.key}>
                  <label className="form-label">{f.label}</label>
                  <input
                    type={f.type}
                    className="form-control"
                    value={form[f.key]}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  />
                </div>
              ))}
              <div className="col-12">
                <label className="form-label">Supplier</label>
                <select className="form-select" value={form.supplier_id} onChange={e => setForm({ ...form, supplier_id: e.target.value })}>
                  <option value="">— Select Supplier —</option>
                  {suppliers.map(s => <option key={s.supplier_id} value={s.supplier_id}>{s.name}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', justifyContent: 'flex-end' }}>
              <button className="btn-danger-custom" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary-custom" onClick={save}>
                {editItem ? 'Update' : 'Add Medicine'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
