import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Badge, Spinner } from 'react-bootstrap';
import { adminAPI } from '../../api/services';
import { toast } from 'react-toastify';

const AllStores = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStores()
      .then(res => setStores(res.data.data || []))
      .catch(() => toast.error('Failed to load stores'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;

  return (
    <div>
      <h4 className="fw-bold mb-4">🏪 All Medical Stores ({stores.length})</h4>
      <Row xs={1} md={2} lg={3} className="g-4">
        {stores.map(store => (
          <Col key={store.id}>
            <Card className="shadow-sm border-0 rounded-4 h-100">
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h5 className="fw-bold mb-0">{store.name}</h5>
                  <Badge bg={store.active ? 'success' : 'secondary'}>{store.active ? 'Active' : 'Inactive'}</Badge>
                </div>
                <div className="text-muted mb-1">📍 {store.location}</div>
                {store.ownerName && <div className="text-muted small">👤 Owner: {store.ownerName}</div>}
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default AllStores;
