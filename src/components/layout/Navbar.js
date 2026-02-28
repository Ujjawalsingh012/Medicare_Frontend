import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar as BSNavbar, Container, Nav, Badge, Button } from 'react-bootstrap';
import { FiShoppingCart, FiLogOut, FiUser } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <BSNavbar bg="white" expand="lg" className="shadow-sm px-3 mb-3" style={{ borderBottom: '1px solid #dee2e6' }}>
      <Container fluid>
        <BSNavbar.Brand className="fw-bold text-primary fs-4">
          💊 Medicare
        </BSNavbar.Brand>
        <Nav className="ms-auto d-flex align-items-center gap-3">
          {user?.role === 'CUSTOMER' && (
            <Link to="/cart" className="position-relative text-decoration-none text-dark">
              <FiShoppingCart size={22} />
              {cartCount > 0 && (
                <Badge bg="danger" className="position-absolute" style={{ top: '-8px', right: '-8px', fontSize: '0.65rem' }}>
                  {cartCount}
                </Badge>
              )}
            </Link>
          )}
          <div className="d-flex align-items-center gap-2">
            <FiUser size={18} className="text-secondary" />
            <span className="text-secondary small">{user?.name}</span>
            <Badge bg={user?.role === 'ADMIN' ? 'danger' : user?.role === 'MEDICAL_TEAM' ? 'warning' : 'success'}>
              {user?.role}
            </Badge>
          </div>
          <Button variant="outline-danger" size="sm" onClick={handleLogout}>
            <FiLogOut /> Logout
          </Button>
        </Nav>
      </Container>
    </BSNavbar>
  );
};

export default Navbar;
