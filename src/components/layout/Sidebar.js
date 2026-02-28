import React from 'react';
import { NavLink } from 'react-router-dom';
import { Nav } from 'react-bootstrap';
import { FiHome, FiShoppingBag, FiShoppingCart, FiClipboard, FiUsers, FiBarChart2, FiGrid, FiPackage, FiStore } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();

  const customerLinks = [
    { to: '/medicines', icon: <FiShoppingBag />, label: 'Medicines' },
    { to: '/cart', icon: <FiShoppingCart />, label: 'My Cart' },
    { to: '/orders', icon: <FiClipboard />, label: 'My Orders' },
  ];

  const medicalLinks = [
    { to: '/medical/dashboard', icon: <FiHome />, label: 'Dashboard' },
    { to: '/medical/store', icon: <FiStore />, label: 'My Store' },
    { to: '/medical/medicines', icon: <FiPackage />, label: 'Medicines' },
    { to: '/medical/orders', icon: <FiClipboard />, label: 'Orders' },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', icon: <FiBarChart2 />, label: 'Dashboard' },
    { to: '/admin/users', icon: <FiUsers />, label: 'Users' },
    { to: '/admin/stores', icon: <FiGrid />, label: 'Stores' },
    { to: '/medicines', icon: <FiShoppingBag />, label: 'Medicines' },
  ];

  const links = user?.role === 'ADMIN' ? adminLinks
               : user?.role === 'MEDICAL_TEAM' ? medicalLinks
               : customerLinks;

  return (
    <div className="sidebar d-none d-md-block">
      <div className="px-3 pb-4">
        <div className="text-white fw-bold fs-4 mb-4 text-center pt-2">
          💊 Medicare
        </div>
        <Nav className="flex-column">
          {links.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `nav-link d-flex align-items-center gap-2 ${isActive ? 'active' : ''}`}
            >
              {link.icon}
              <span>{link.label}</span>
            </NavLink>
          ))}
        </Nav>
      </div>
    </div>
  );
};

export default Sidebar;
