import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import MedicineList from './pages/customer/MedicineList';
import MedicineDetail from './pages/customer/MedicineDetail';
import Cart from './pages/customer/Cart';
import OrderHistory from './pages/customer/OrderHistory';
import Checkout from './pages/customer/Checkout';

// Medical Team Pages
import MedicalDashboard from './pages/medical/MedicalDashboard';
import ManageMedicines from './pages/medical/ManageMedicines';
import StoreOrders from './pages/medical/StoreOrders';
import ManageStore from './pages/medical/ManageStore';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import AllStores from './pages/admin/AllStores';

// Layout
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-spinner"><div className="spinner-border text-primary" /></div>;
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

const AppLayout = ({ children }) => {
  const { user } = useAuth();
  if (!user) return children;
  return (
    <div className="d-flex">
      <Sidebar />
      <div className="main-content flex-grow-1">
        <Navbar />
        <div className="container-fluid py-3">{children}</div>
      </div>
    </div>
  );
};

const HomeRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'ADMIN') return <Navigate to="/admin/dashboard" />;
  if (user.role === 'MEDICAL_TEAM') return <Navigate to="/medical/dashboard" />;
  return <Navigate to="/medicines" />;
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <ToastContainer position="top-right" autoClose={3000} />
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<HomeRedirect />} />

            {/* Customer Routes */}
            <Route path="/medicines" element={
              <AppLayout>
                <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                  <MedicineList />
                </ProtectedRoute>
              </AppLayout>
            } />
            <Route path="/medicines/:id" element={
              <AppLayout>
                <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                  <MedicineDetail />
                </ProtectedRoute>
              </AppLayout>
            } />
            <Route path="/cart" element={
              <AppLayout>
                <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                  <Cart />
                </ProtectedRoute>
              </AppLayout>
            } />
            <Route path="/checkout" element={
              <AppLayout>
                <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                  <Checkout />
                </ProtectedRoute>
              </AppLayout>
            } />
            <Route path="/orders" element={
              <AppLayout>
                <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                  <OrderHistory />
                </ProtectedRoute>
              </AppLayout>
            } />

            {/* Medical Team Routes */}
            <Route path="/medical/dashboard" element={
              <AppLayout>
                <ProtectedRoute allowedRoles={['MEDICAL_TEAM', 'ADMIN']}>
                  <MedicalDashboard />
                </ProtectedRoute>
              </AppLayout>
            } />
            <Route path="/medical/medicines" element={
              <AppLayout>
                <ProtectedRoute allowedRoles={['MEDICAL_TEAM', 'ADMIN']}>
                  <ManageMedicines />
                </ProtectedRoute>
              </AppLayout>
            } />
            <Route path="/medical/orders" element={
              <AppLayout>
                <ProtectedRoute allowedRoles={['MEDICAL_TEAM', 'ADMIN']}>
                  <StoreOrders />
                </ProtectedRoute>
              </AppLayout>
            } />
            <Route path="/medical/store" element={
              <AppLayout>
                <ProtectedRoute allowedRoles={['MEDICAL_TEAM', 'ADMIN']}>
                  <ManageStore />
                </ProtectedRoute>
              </AppLayout>
            } />

            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={
              <AppLayout>
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboard />
                </ProtectedRoute>
              </AppLayout>
            } />
            <Route path="/admin/users" element={
              <AppLayout>
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <UserManagement />
                </ProtectedRoute>
              </AppLayout>
            } />
            <Route path="/admin/stores" element={
              <AppLayout>
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AllStores />
                </ProtectedRoute>
              </AppLayout>
            } />
          </Routes>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
