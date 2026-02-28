import React, { useState, useEffect } from 'react';
import { Card, Button, Form, Modal, Badge, Row, Col } from 'react-bootstrap';
import { FiPlus, FiEdit2 } from 'react-icons/fi';
import { storeAPI } from '../../api/services';
import { toast } from 'react-toastify';

const ManageStore = () => {
  const [stores, setStores] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', location: '' });

  useEffect(() => { fetchStores(); }, []);

  const fetchStores = () => {
    storeAPI.getMyStores().then(res => setStores(res.data.data || []));
  };

  const openModal = (store = null) => {
    if (store) { setForm({ name: store.name, location: store.location }); setEditingId(store.id); }
    else { setForm({ name: '', location: '' }); setEditingId(null); }
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) { await storeAPI.update(editingId, form); toast.success('Store updated!'); }
      else { await storeAPI.create(form); toast.success('Store created!'); }
      setShowModal(false);
      fetchStores();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">🏥 My Stores</h4>
        <Button variant="primary" onClick={() => openModal()}><FiPlus className="me-1" /> New Store</Button>
      </div>
      <Row xs={1} md={2} lg={3} className="g-4">
        {stores.map(store => (
          <Col key={store.id}>
            <Card className="shadow-sm border-0 rounded-4 h-100">
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="fw-bold">{store.name}</h5>
                    <div className="text-muted mb-2">📍 {store.location}</div>
                    <Badge bg={store.active ? 'success' : 'secondary'}>{store.active ? 'Active' : 'Inactive'}</Badge>
                  </div>
                  <Button variant="outline-primary" size="sm" onClick={() => openModal(store)}><FiEdit2 /></Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
        {stores.length === 0 && (
          <Col xs={12}><p className="text-muted text-center py-5">No stores yet. Create your first store!</p></Col>
        )}
      </Row>
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>{editingId ? 'Edit Store' : 'Create Store'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSave}>
            <Form.Group className="mb-3">
              <Form.Label>Store Name *</Form.Label>
              <Form.Control value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </Form.Group>
            <Form.Group className="mb-4">
              <Form.Label>Location *</Form.Label>
              <Form.Control value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} required />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button type="submit" variant="primary">{editingId ? 'Update' : 'Create'}</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default ManageStore;
