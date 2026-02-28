import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Form, InputGroup, Badge, Spinner, Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FiSearch, FiShoppingCart, FiFilter, FiRefreshCw, FiEye } from 'react-icons/fi';
import { medicineAPI, storeAPI } from '../../api/services';
import { useCart } from '../../context/CartContext';
import { toast } from 'react-toastify';

const MedicineList = () => {
  const [medicines, setMedicines] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchName, setSearchName] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [storeId, setStoreId] = useState('');
  const [compareModal, setCompareModal] = useState({ show: false, medicines: [], name: '' });
  const { addToCart } = useCart();

  useEffect(() => {
    fetchMedicines();
    storeAPI.getAll().then(res => setStores(res.data.data || []));
  }, []);

  const fetchMedicines = async (params = {}) => {
    setLoading(true);
    try {
      const res = await medicineAPI.getAll({ sortBy, name: searchName, storeId, ...params });
      setMedicines(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load medicines');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchMedicines({ name: searchName, sortBy, storeId: storeId || undefined });
  };

  const handleCompare = async (name) => {
    try {
      const res = await medicineAPI.compare(name);
      setCompareModal({ show: true, medicines: res.data.data || [], name });
    } catch {
      toast.error('Failed to compare medicines');
    }
  };

  const handleAddToCart = async (medicine) => {
    if (medicine.stock === 0) return toast.warn('Out of stock');
    try {
      await addToCart(medicine.id, 1);
      toast.success(`${medicine.name} added to cart!`);
    } catch {
      toast.error('Failed to add to cart');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">💊 Medicines</h4>
        <Button variant="outline-secondary" size="sm" onClick={() => fetchMedicines()}>
          <FiRefreshCw className="me-1" /> Refresh
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm mb-4">
        <Card.Body>
          <Form onSubmit={handleSearch}>
            <Row className="g-3 align-items-end">
              <Col md={4}>
                <Form.Label className="small fw-semibold">Search Medicine</Form.Label>
                <InputGroup>
                  <Form.Control
                    placeholder="e.g., Paracetamol"
                    value={searchName}
                    onChange={e => setSearchName(e.target.value)}
                  />
                  <Button type="submit" variant="primary"><FiSearch /></Button>
                </InputGroup>
              </Col>
              <Col md={3}>
                <Form.Label className="small fw-semibold">Sort By</Form.Label>
                <Form.Select value={sortBy} onChange={e => setSortBy(e.target.value)}>
                  <option value="">Name (A-Z)</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </Form.Select>
              </Col>
              <Col md={3}>
                <Form.Label className="small fw-semibold">Store</Form.Label>
                <Form.Select value={storeId} onChange={e => setStoreId(e.target.value)}>
                  <option value="">All Stores</option>
                  {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </Form.Select>
              </Col>
              <Col md={2}>
                <Button variant="primary" className="w-100" type="submit">
                  <FiFilter className="me-1" /> Filter
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {loading ? (
        <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
      ) : medicines.length === 0 ? (
        <div className="text-center py-5 text-muted">No medicines found</div>
      ) : (
        <Row xs={1} sm={2} md={3} lg={4} className="g-4">
          {medicines.map(medicine => (
            <Col key={medicine.id}>
              <Card className="medicine-card h-100 shadow-sm">
                <Card.Body className="p-3">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h6 className="fw-bold mb-0 text-truncate">{medicine.name}</h6>
                    <Badge bg={medicine.stock > 0 ? 'success' : 'danger'} className="ms-2 flex-shrink-0">
                      {medicine.stock > 0 ? `${medicine.stock} left` : 'Out'}
                    </Badge>
                  </div>
                  <p className="text-muted small mb-1">{medicine.description?.slice(0, 60)}...</p>
                  <div className="text-muted small mb-1">🏪 {medicine.medicalStoreName}</div>
                  {medicine.category && <Badge bg="light" text="dark" className="mb-2">{medicine.category}</Badge>}
                  <div className="fs-5 fw-bold text-primary mb-3">₹{medicine.price}</div>
                  <div className="d-flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-grow-1"
                      disabled={medicine.stock === 0}
                      onClick={() => handleAddToCart(medicine)}
                    >
                      <FiShoppingCart className="me-1" /> Add
                    </Button>
                    <Link to={`/medicines/${medicine.id}`}>
                      <Button variant="outline-secondary" size="sm"><FiEye /></Button>
                    </Link>
                    <Button variant="outline-info" size="sm" onClick={() => handleCompare(medicine.name)} title="Compare prices">
                      ⚖️
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Compare Modal */}
      <Modal show={compareModal.show} onHide={() => setCompareModal({ ...compareModal, show: false })} centered>
        <Modal.Header closeButton>
          <Modal.Title>Compare: {compareModal.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {compareModal.medicines.length === 0 ? (
            <p className="text-muted text-center">No alternatives found</p>
          ) : (
            compareModal.medicines.map((m, i) => (
              <div key={m.id} className={`d-flex justify-content-between align-items-center p-3 rounded mb-2 ${i === 0 ? 'bg-success bg-opacity-10 border border-success' : 'bg-light'}`}>
                <div>
                  <div className="fw-semibold">{m.medicalStoreName}</div>
                  <div className="text-muted small">{m.storeLocation}</div>
                  {m.manufacturer && <div className="text-muted small">by {m.manufacturer}</div>}
                </div>
                <div className="text-end">
                  <div className="fw-bold text-primary fs-5">₹{m.price}</div>
                  {i === 0 && <Badge bg="success">Cheapest</Badge>}
                  <div>
                    <Button size="sm" variant="outline-primary" className="mt-1" onClick={() => { handleAddToCart(m); setCompareModal({ ...compareModal, show: false }); }}>
                      Add to Cart
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default MedicineList;
