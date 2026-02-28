import React, { useState, useEffect } from 'react';
import { Card, Badge, Accordion, Spinner, Table } from 'react-bootstrap';
import { orderAPI } from '../../api/services';
import { toast } from 'react-toastify';

const statusColor = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  PROCESSING: 'primary',
  SHIPPED: 'secondary',
  DELIVERED: 'success',
  CANCELLED: 'danger',
};

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getMyOrders()
      .then(res => setOrders(res.data.data || []))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;

  return (
    <div>
      <h4 className="fw-bold mb-4">📋 My Orders</h4>
      {orders.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <div className="fs-1">📦</div>
          <p>No orders yet</p>
        </div>
      ) : (
        <Accordion>
          {orders.map((order, i) => (
            <Accordion.Item key={order.id} eventKey={String(i)} className="mb-2 border-0 shadow-sm rounded-3 overflow-hidden">
              <Accordion.Header>
                <div className="d-flex justify-content-between align-items-center w-100 me-3">
                  <span>Order #{order.id} — {order.medicalStoreName}</span>
                  <div className="d-flex gap-2 align-items-center">
                    <Badge bg={statusColor[order.status] || 'secondary'}>{order.status}</Badge>
                    <span className="fw-bold text-primary">₹{order.totalAmount}</span>
                    <small className="text-muted">{new Date(order.createdAt).toLocaleDateString()}</small>
                  </div>
                </div>
              </Accordion.Header>
              <Accordion.Body>
                <Table size="sm" className="mb-0">
                  <thead className="table-light">
                    <tr><th>Medicine</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr>
                  </thead>
                  <tbody>
                    {order.items?.map(item => (
                      <tr key={item.id}>
                        <td>{item.medicineName}</td>
                        <td>{item.quantity}</td>
                        <td>₹{item.price}</td>
                        <td>₹{item.subtotal}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {order.address && <div className="mt-2 text-muted small">📍 {order.address}</div>}
              </Accordion.Body>
            </Accordion.Item>
          ))}
        </Accordion>
      )}
    </div>
  );
};

export default OrderHistory;
