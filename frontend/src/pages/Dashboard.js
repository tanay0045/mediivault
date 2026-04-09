import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

const COLORS = ['#00b4d8', '#0a1628', '#e63946', '#10b981', '#f59e0b'];

export default function Dashboard({ toast }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get('/api/dashboard')
      .then((res) => {
        console.log(res.data);
        setData(res.data);
      })
      .catch((err) => {
        console.error(err);
        setError('Could not connect to backend. Make sure Flask is running on port 5000.');
        toast && toast('Failed to load dashboard', 'error');
      });
  }, []);

  if (error) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: '#e63946' }}>
        <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⚠️</div>
        <strong>Backend Unreachable</strong>
        <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>{error}</p>
        <button className="btn-primary-custom" style={{ marginTop: '1rem' }}
          onClick={() => { setError(null); window.location.reload(); }}>
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        Loading dashboard...
      </div>
    );
  }

  const stats = [
    { label: 'Total Medicines', value: data.total_medicines, icon: '💊', color: '#00b4d8' },
    { label: 'Suppliers', value: data.total_suppliers, icon: '🏭', color: '#0a1628' },
    { label: 'Total Orders', value: data.total_orders, icon: '🧾', color: '#10b981' },
    { label: 'Low Stock Items', value: data.low_stock, icon: '⚠️', color: '#e63946' },
    { label: 'Patients', value: data.total_patients, icon: '🧑‍⚕️', color: '#f59e0b' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome to MediVault — Medical Inventory Management System</p>
      </div>

      {/* STAT CARDS */}
      <div className="stat-grid">
        {stats.map((s, i) => (
          <div className="stat-card" key={i}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-accent" style={{ background: s.color }}></div>
          </div>
        ))}
      </div>

      {/* CHARTS */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        
        {/* BAR CHART */}
        <div className="chart-card">
          <h5>Top 5 Medicines by Sales</h5>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.top_medicines}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef1f8" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="total_sold" fill="#00b4d8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* PIE CHART */}
        <div className="chart-card">
          <h5>Sales Distribution</h5>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={data.top_medicines}
                dataKey="total_sold"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ name, percent }) =>
                  `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`
                }
              >
                {data.top_medicines.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* RECENT ORDERS */}
      <div className="table-card">
        <div className="table-card-header">
          <h5>📅 Recent Orders</h5>
        </div>

        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Patient</th>
              <th>Date</th>
              <th>Amount (₹)</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {data.recent_orders.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', color: '#6b7280' }}>
                  No recent orders
                </td>
              </tr>
            ) : (
              data.recent_orders.map((r, i) => (
                <tr key={i}>
                  <td><strong>#ORD-{String(r.order_id).padStart(3, '0')}</strong></td>
                  <td>{r.patient_name || '—'}</td>
                  <td>{r.day}</td>
                  <td>₹{parseFloat(r.total_amount).toFixed(2)}</td>
                  <td>
                    <span className={`badge-status badge-${r.status?.toLowerCase()}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}