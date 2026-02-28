import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Form, Button, ListGroup, Badge } from 'react-bootstrap';
import { orderAPI } from '../../api/services';
import { useCart } from '../../context/CartContext';
import { toast } from 'react-toastify';

const Checkout = () => {
  const { cartItems, clearCart } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const total = cartItems.reduce((sum, item) => sum + parseFloat(item.subtotal || 0), 0);

  // Group cart items by store
  const storeGroups = cartItems.reduce((groups, item) => {
    const storeId = item.medicalStoreId;
    if (!groups[storeId]) {
      groups[storeId] = { storeName: item.medicalStoreName, items: [] };
    }
    groups[storeId].items.push(item);
    return groups;
  }, {});

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return toast.warn('Cart is empty');
    setLoading(true);
    try {
      // Place separate order for each store
      for (const [storeId, group] of Object.entries(storeGroups)) {
        await orderAPI.place({
          medicalStoreId: parseInt(storeId),
          address,
          items: group.items.map(i => ({ medicineId: i.medicineId, quantity: i.quantity }))
        });
      }
      await clearCart();
      toast.success('Order(s) placed successfully!');
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h4 className="fw-bold mb-4">📦 Checkout</h4>
      <div className="row">
        <div className="col-md-7">
          <Card className="shadow-sm border-0 rounded-4 mb-4">
            <Card.Header className="bg-white border-0 pt-4 px-4">
              <h6 className="fw-bold">Delivery Details</h6>
            </Card.Header>
            <Card.Body className="px-4">
              <Form onSubmit={handlePlaceOrder}>
                <Form.Group className="mb-4">
                  <Form.Label>Delivery Address</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Enter your delivery address"
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    required
                  />
                </Form.Group>
                <Button type="submit" variant="success" size="lg" className="w-100" disabled={loading}>
                  {loading ? <span className="spinner-border spinner-border-sm me-2" /> : '✅ '}
                  {loading ? 'Placing Order...' : `Place Order — ₹${total.toFixed(2)}`}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </div>
        <div className="col-md-5">
          <Card className="shadow-sm border-0 rounded-4">
            <Card.Header className="bg-white border-0 pt-4 px-4">
              <h6 className="fw-bold">Order Summary</h6>
            </Card.Header>
            <Card.Body className="px-4">
              {Object.entries(storeGroups).map(([storeId, group]) => (
                <div key={storeId} className="mb-3">
                  <Badge bg="primary" className="mb-2">{group.storeName}</Badge>
                  <ListGroup variant="flush">
                    {group.items.map(item => (
                      <ListGroup.Item key={item.id} className="px-0 py-1 d-flex justify-content-between">
                        <span className="small">{item.medicineName} × {item.quantity}</span>
                        <span className="small fw-bold">₹{item.subtotal}</span>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                </div>
              ))}
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5">
                <span>Total</span>
                <span className="text-primary">₹{total.toFixed(2)}</span>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
