import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, Table, Button, Badge } from 'react-bootstrap';
import { FiTrash2, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import { cartAPI } from '../../api/services';
import { toast } from 'react-toastify';

const Cart = () => {
  const { cartItems, fetchCart, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  const total = cartItems.reduce((sum, item) => sum + parseFloat(item.subtotal || 0), 0);

  const handleQuantityChange = async (cartItemId, quantity) => {
    try {
      await cartAPI.update(cartItemId, quantity);
      await fetchCart();
    } catch (err) {
      toast.error('Failed to update quantity');
    }
  };

  const handleRemove = async (medicineId) => {
    try {
      await removeFromCart(medicineId);
      toast.success('Item removed');
    } catch {
      toast.error('Failed to remove item');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-5">
        <div className="fs-1">🛒</div>
        <h4 className="text-muted">Your cart is empty</h4>
        <Link to="/medicines"><Button variant="primary" className="mt-3">Browse Medicines</Button></Link>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">🛒 My Cart ({cartItems.length} items)</h4>
        <Button variant="outline-danger" size="sm" onClick={() => clearCart()}>Clear Cart</Button>
      </div>

      <Card className="shadow-sm border-0 rounded-4">
        <Table responsive hover className="mb-0">
          <thead className="table-light">
            <tr>
              <th>Medicine</th>
              <th>Store</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {cartItems.map(item => (
              <tr key={item.id}>
                <td>
                  <div className="fw-semibold">{item.medicineName}</div>
                  <Badge bg={item.availableStock > 0 ? 'success' : 'danger'} style={{ fontSize: '0.7rem' }}>
                    {item.availableStock} left
                  </Badge>
                </td>
                <td className="text-muted small">{item.medicalStoreName}</td>
                <td className="fw-semibold">₹{item.price}</td>
                <td>
                  <div className="d-flex align-items-center gap-2">
                    <Button size="sm" variant="outline-secondary"
                      onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}>−</Button>
                    <span className="fw-bold">{item.quantity}</span>
                    <Button size="sm" variant="outline-secondary"
                      onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      disabled={item.quantity >= item.availableStock}>+</Button>
                  </div>
                </td>
                <td className="fw-bold text-primary">₹{item.subtotal}</td>
                <td>
                  <Button variant="outline-danger" size="sm" onClick={() => handleRemove(item.medicineId)}>
                    <FiTrash2 />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>

      <Card className="shadow-sm border-0 rounded-4 mt-4">
        <Card.Body className="p-4">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <div className="text-muted">Total Amount</div>
              <div className="fs-3 fw-bold text-primary">₹{total.toFixed(2)}</div>
            </div>
            <Button variant="success" size="lg" onClick={() => navigate('/checkout')}>
              Proceed to Checkout <FiArrowRight className="ms-2" />
            </Button>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Cart;
