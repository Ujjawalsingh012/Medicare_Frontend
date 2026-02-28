import React, { useState, useEffect } from 'react';
import { Card, Table, Badge, Button, Form, Spinner } from 'react-bootstrap';
import { orderAPI, storeAPI } from '../../api/services';
import { toast } from 'react-toastify';

const statusColor = {
  PENDING: 'warning', CONFIRMED: 'info', PROCESSING: 'primary',
  SHIPPED: 'secondary', DELIVERED: 'success', CANCELLED: 'danger'
};

const StoreOrders = () => {
  const [orders, setOrders] = useState([]);
  const [stores, setStores] = useState([]);
  const [selectedStore, setSelectedStore] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    storeAPI.getMyStores().then(res => {
      const s = res.data.data || [];
      setStores(s);
      if (s.length > 0) {
        setSelectedStore(s[0].id);
        loadOrders(s[0].id);
      }
    });
  }, []);

  const loadOrders = (storeId) => {
    setLoading(true);
    orderAPI.getStoreOrders(storeId)
      .then(res => setOrders(res.data.data || []))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await orderAPI.updateStatus(orderId, status);
      toast.success('Status updated!');
      loadOrders(selectedStore);
    } catch { toast.error('Update failed'); }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">📋 Store Orders</h4>
        {stores.length > 1 && (
          <Form.Select style={{ width: '200px' }} value={selectedStore}
            onChange={e => { setSelectedStore(e.target.value); loadOrders(e.target.value); }}>
            {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Form.Select>
        )}
      </div>
      <Card className="shadow-sm border-0 rounded-4">
        {loading ? <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div> : (
          <Table responsive hover className="mb-0">
            <thead className="table-light">
              <tr><th>#</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th><th>Update Status</th></tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-muted py-4">No orders</td></tr>
              ) : orders.map(order => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>{order.userName}</td>
                  <td className="fw-bold text-primary">₹{order.totalAmount}</td>
                  <td><Badge bg={statusColor[order.status] || 'secondary'}>{order.status}</Badge></td>
                  <td className="text-muted small">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Form.Select size="sm" style={{ width: '140px' }} value={order.status}
                      onChange={e => handleStatusChange(order.id, e.target.value)}>
                      {['PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED'].map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </Form.Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
};

export default StoreOrders;
