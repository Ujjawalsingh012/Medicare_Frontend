import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { authAPI } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await authAPI.login(form);
      login(res.data.data);
      toast.success('Login successful!');
      const role = res.data.data.role;
      if (role === 'ADMIN') navigate('/admin/dashboard');
      else if (role === 'MEDICAL_TEAM') navigate('/medical/dashboard');
      else navigate('/medicines');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} sm={10} md={6} lg={5}>
            <Card className="shadow-lg border-0 rounded-4">
              <Card.Body className="p-5">
                <div className="text-center mb-4">
                  <div className="fs-1">💊</div>
                  <h2 className="fw-bold text-primary">Medicare</h2>
                  <p className="text-muted">Sign in to your account</p>
                </div>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      placeholder="Enter email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </Form.Group>
                  <Form.Group className="mb-4">
                    <Form.Label>Password</Form.Label>
                    <Form.Control
                      type="password"
                      placeholder="Enter password"
                      value={form.password}
                      onChange={e => setForm({ ...form, password: e.target.value })}
                      required
                    />
                  </Form.Group>
                  <Button type="submit" variant="primary" className="w-100 py-2 fw-semibold" disabled={loading}>
                    {loading ? <span className="spinner-border spinner-border-sm me-2" /> : null}
                    {loading ? 'Signing in...' : 'Sign In'}
                  </Button>
                </Form>
                <div className="text-center mt-3">
                  <small className="text-muted">
                    Don't have an account? <Link to="/register" className="text-primary fw-semibold">Register</Link>
                  </small>
                </div>
                <hr />
                <div className="small text-muted text-center">
                  <strong>Demo Accounts:</strong><br />
                  Admin: admin@medicare.com / admin123<br />
                  Medical: sharma@medicare.com / med123<br />
                  Customer: john@example.com / customer123
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Login;
