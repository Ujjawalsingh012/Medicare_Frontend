import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Spinner, Table, Badge } from 'react-bootstrap';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { adminAPI } from '../../api/services';
import { toast } from 'react-toastify';

const StatCard = ({ title, value, icon, color, subtitle }) => (
  <Card className="stat-card border-0 shadow-sm h-100">
    <Card.Body className="p-4">
      <div className="d-flex justify-content-between align-items-start">
        <div>
          <div className="text-muted small fw-semibold text-uppercase mb-1">{title}</div>
          <div className="fs-2 fw-bold" style={{ color }}>{value}</div>
          {subtitle && <div className="text-muted small mt-1">{subtitle}</div>}
        </div>
        <div className="fs-2 p-2 rounded-3" style={{ backgroundColor: `${color}15` }}>{icon}</div>
      </div>
    </Card.Body>
  </Card>
);

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard()
      .then(res => setData(res.data.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;
  if (!data) return null;

  const chartData = Object.entries(data.monthlyRevenue || {}).map(([month, revenue]) => ({
    month: month.slice(0, 3),
    revenue: parseFloat(revenue) || 0
  }));

  return (
    <div>
      <h4 className="fw-bold mb-4">📊 Admin Dashboard</h4>
      <Row className="g-4 mb-4">
        <Col xs={6} md={3}><StatCard title="Total Customers" value={data.totalUsers} icon="👥" color="#0d6efd" /></Col>
        <Col xs={6} md={3}><StatCard title="Medical Teams" value={data.totalMedicalTeams} icon="🏥" color="#198754" /></Col>
        <Col xs={6} md={3}><StatCard title="Total Medicines" value={data.totalMedicines} icon="💊" color="#6f42c1" /></Col>
        <Col xs={6} md={3}><StatCard title="Total Orders" value={data.totalOrders} icon="📦" color="#fd7e14" /></Col>
      </Row>

      <Row className="g-4 mb-4">
        <Col md={8}>
          <Card className="shadow-sm border-0 rounded-4 h-100">
            <Card.Header className="bg-white border-0 pt-4 px-4">
              <h6 className="fw-bold">Monthly Revenue (Current Year)</h6>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(val) => [`₹${val.toFixed(2)}`, 'Revenue']} />
                  <Bar dataKey="revenue" fill="#0d6efd" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm border-0 rounded-4 h-100">
            <Card.Header className="bg-white border-0 pt-4 px-4">
              <h6 className="fw-bold">Top Selling Stores</h6>
            </Card.Header>
            <Card.Body>
              {(data.topStores || []).length === 0 ? (
                <p className="text-muted text-center">No sales data yet</p>
              ) : (
                data.topStores.map((store, i) => (
                  <div key={store.storeId} className="d-flex justify-content-between align-items-center p-2 mb-2 rounded bg-light">
                    <div>
                      <span className="me-2 fw-bold text-muted">#{i + 1}</span>
                      <span className="fw-semibold">{store.storeName}</span>
                    </div>
                    <span className="fw-bold text-success">₹{parseFloat(store.revenue).toFixed(0)}</span>
                  </div>
                ))
              )}
              <div className="mt-3 pt-3 border-top">
                <div className="d-flex justify-content-between">
                  <span className="fw-semibold">Total Revenue</span>
                  <span className="fw-bold text-primary fs-5">₹{parseFloat(data.totalRevenue || 0).toFixed(2)}</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboard;
