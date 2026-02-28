import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Spinner, Badge } from 'react-bootstrap';
import { storeAPI, orderAPI, medicineAPI } from '../../api/services';
import { toast } from 'react-toastify';

const StatCard = ({ title, value, icon, color }) => (
  <Card className="stat-card border-0 h-100" style={{ borderLeft: `4px solid ${color}` }}>
    <Card.Body className="p-4">
      <div className="d-flex justify-content-between align-items-center">
        <div>
          <div className="text-muted small fw-semibold text-uppercase">{title}</div>
          <div className="fs-3 fw-bold mt-1">{value}</div>
        </div>
        <div className="fs-1">{icon}</div>
      </div>
    </Card.Body>
  </Card>
);

const MedicalDashboard = () => {
  const [stats, setStats] = useState({ orders: 0, medicines: 0, pending: 0 });
  const [stores, setStores] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const storeRes = await storeAPI.getMyStores();
        const myStores = storeRes.data.data || [];
        setStores(myStores);

        if (myStores.length > 0) {
          const orderRes = await orderAPI.getStoreOrders(myStores[0].id);
          const orders = orderRes.data.data || [];
          setRecentOrders(orders.slice(0, 5));
          setStats({
            orders: orders.length,
            pending: orders.filter(o => o.status === 'PENDING').length,
            stores: myStores.length,
          });
        }
      } catch {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;

  return (
    <div>
      <h4 className="fw-bold mb-4">📊 Medical Team Dashboard</h4>
      <Row className="g-4 mb-4">
        <Col md={4}><StatCard title="My Stores" value={stores.length} icon="🏥" color="#0d6efd" /></Col>
        <Col md={4}><StatCard title="Total Orders" value={stats.orders} icon="📦" color="#198754" /></Col>
        <Col md={4}><StatCard title="Pending Orders" value={stats.pending} icon="⏳" color="#ffc107" /></Col>
      </Row>
      <Card className="shadow-sm border-0 rounded-4">
        <Card.Header className="bg-white border-0 pt-4 px-4">
          <h6 className="fw-bold">Recent Orders</h6>
        </Card.Header>
        <Card.Body>
          {recentOrders.length === 0 ? <p className="text-muted text-center">No orders yet</p> : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead className="table-light"><tr><th>#</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {recentOrders.map(order => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.userName}</td>
                      <td className="fw-bold text-primary">₹{order.totalAmount}</td>
                      <td><Badge bg={order.status === 'DELIVERED' ? 'success' : order.status === 'PENDING' ? 'warning' : 'info'}>{order.status}</Badge></td>
                      <td className="text-muted small">{new Date(order.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default MedicalDashboard;
