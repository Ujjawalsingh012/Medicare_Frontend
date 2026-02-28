import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Row, Col, Button, Badge, Spinner, ListGroup } from 'react-bootstrap';
import { FiArrowLeft, FiShoppingCart } from 'react-icons/fi';
import { medicineAPI } from '../../api/services';
import { useCart } from '../../context/CartContext';
import { toast } from 'react-toastify';

const MedicineDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [medicine, setMedicine] = useState(null);
  const [alternatives, setAlternatives] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetch = async () => {
      try {
        const [medRes, altRes] = await Promise.all([
          medicineAPI.getById(id),
          medicineAPI.getAlternatives(id)
        ]);
        setMedicine(medRes.data.data);
        setAlternatives(altRes.data.data || []);
      } catch {
        toast.error('Medicine not found');
        navigate('/medicines');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  if (loading) return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;
  if (!medicine) return null;

  return (
    <div>
      <Button variant="outline-secondary" size="sm" className="mb-4" onClick={() => navigate(-1)}>
        <FiArrowLeft className="me-1" /> Back
      </Button>
      <Row>
        <Col md={8}>
          <Card className="shadow-sm border-0 rounded-4 mb-4">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h3 className="fw-bold">{medicine.name}</h3>
                  {medicine.category && <Badge bg="primary" className="me-2">{medicine.category}</Badge>}
                  <Badge bg={medicine.stock > 0 ? 'success' : 'danger'}>
                    {medicine.stock > 0 ? `${medicine.stock} in stock` : 'Out of stock'}
                  </Badge>
                </div>
                <div className="fs-3 fw-bold text-primary">₹{medicine.price}</div>
              </div>
              <p className="text-muted">{medicine.description}</p>
              <ListGroup variant="flush" className="mb-4">
                <ListGroup.Item className="px-0"><strong>Store:</strong> {medicine.medicalStoreName}</ListGroup.Item>
                <ListGroup.Item className="px-0"><strong>Location:</strong> {medicine.storeLocation}</ListGroup.Item>
                {medicine.manufacturer && <ListGroup.Item className="px-0"><strong>Manufacturer:</strong> {medicine.manufacturer}</ListGroup.Item>}
              </ListGroup>
              <Button
                variant="primary"
                size="lg"
                disabled={medicine.stock === 0}
                onClick={async () => {
                  await addToCart(medicine.id, 1);
                  toast.success('Added to cart!');
                }}
              >
                <FiShoppingCart className="me-2" />
                {medicine.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
              </Button>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm border-0 rounded-4">
            <Card.Header className="bg-info bg-opacity-10 border-0">
              <h6 className="fw-bold mb-0">🤖 AI Suggestions</h6>
              <small className="text-muted">Cheaper alternatives from other stores</small>
            </Card.Header>
            <Card.Body className="p-3">
              {alternatives.length === 0 ? (
                <p className="text-muted small text-center py-2">No alternatives found</p>
              ) : (
                alternatives.map(alt => (
                  <div key={alt.id} className="border rounded p-2 mb-2">
                    <div className="d-flex justify-content-between">
                      <div>
                        <div className="fw-semibold small">{alt.medicalStoreName}</div>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>{alt.storeLocation}</div>
                      </div>
                      <div className="text-end">
                        <div className="fw-bold text-success">₹{alt.price}</div>
                        {parseFloat(alt.price) < parseFloat(medicine.price) && (
                          <Badge bg="success" style={{ fontSize: '0.65rem' }}>
                            Save ₹{(medicine.price - alt.price).toFixed(2)}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button size="sm" variant="outline-primary" className="w-100 mt-1" onClick={async () => {
                      await addToCart(alt.id, 1);
                      toast.success('Added to cart!');
                    }}>Add</Button>
                  </div>
                ))
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default MedicineDetail;
