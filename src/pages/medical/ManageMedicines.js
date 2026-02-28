import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Badge, Modal, Form, Spinner } from 'react-bootstrap';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { medicineAPI, storeAPI } from '../../api/services';
import { toast } from 'react-toastify';

const ManageMedicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', stock: '', category: '', manufacturer: '', medicalStoreId: '' });

  useEffect(() => {
    fetchData();
    storeAPI.getMyStores().then(res => setStores(res.data.data || []));
  }, []);

  const fetchData = async () => {
    try {
      const res = await medicineAPI.getAll({});
      setMedicines(res.data.data || []);
    } catch { toast.error('Failed to load medicines'); }
    finally { setLoading(false); }
  };

  const openModal = (medicine = null) => {
    if (medicine) {
      setForm({ name: medicine.name, description: medicine.description || '', price: medicine.price, stock: medicine.stock, category: medicine.category || '', manufacturer: medicine.manufacturer || '', medicalStoreId: medicine.medicalStoreId });
      setEditingId(medicine.id);
    } else {
      setForm({ name: '', description: '', price: '', stock: '', category: '', manufacturer: '', medicalStoreId: stores[0]?.id || '' });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await medicineAPI.update(editingId, form);
        toast.success('Medicine updated!');
      } else {
        await medicineAPI.add(form);
        toast.success('Medicine added!');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await medicineAPI.delete(id);
      toast.success('Medicine deleted');
      fetchData();
    } catch { toast.error('Delete failed'); }
  };

  if (loading) return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">💊 Manage Medicines</h4>
        <Button variant="primary" onClick={() => openModal()}>
          <FiPlus className="me-1" /> Add Medicine
        </Button>
      </div>
      <Card className="shadow-sm border-0 rounded-4">
        <Table responsive hover className="mb-0">
          <thead className="table-light">
            <tr><th>Name</th><th>Store</th><th>Price</th><th>Stock</th><th>Category</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {medicines.map(m => (
              <tr key={m.id}>
                <td className="fw-semibold">{m.name}</td>
                <td className="text-muted small">{m.medicalStoreName}</td>
                <td className="fw-bold text-primary">₹{m.price}</td>
                <td><Badge bg={m.stock > 10 ? 'success' : m.stock > 0 ? 'warning' : 'danger'}>{m.stock}</Badge></td>
                <td className="text-muted small">{m.category}</td>
                <td>
                  <Button size="sm" variant="outline-primary" className="me-1" onClick={() => openModal(m)}><FiEdit2 /></Button>
                  <Button size="sm" variant="outline-danger" onClick={() => handleDelete(m.id, m.name)}><FiTrash2 /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editingId ? 'Edit Medicine' : 'Add New Medicine'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSave}>
            <div className="row g-3">
              <div className="col-md-6">
                <Form.Group><Form.Label>Name *</Form.Label>
                  <Form.Control value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group><Form.Label>Medical Store *</Form.Label>
                  <Form.Select value={form.medicalStoreId} onChange={e => setForm({ ...form, medicalStoreId: e.target.value })} required>
                    <option value="">Select store</option>
                    {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group><Form.Label>Price (₹) *</Form.Label>
                  <Form.Control type="number" step="0.01" min="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group><Form.Label>Stock *</Form.Label>
                  <Form.Control type="number" min="0" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} required />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group><Form.Label>Category</Form.Label>
                  <Form.Control value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group><Form.Label>Manufacturer</Form.Label>
                  <Form.Control value={form.manufacturer} onChange={e => setForm({ ...form, manufacturer: e.target.value })} />
                </Form.Group>
              </div>
              <div className="col-12">
                <Form.Group><Form.Label>Description</Form.Label>
                  <Form.Control as="textarea" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </Form.Group>
              </div>
            </div>
            <div className="d-flex justify-content-end gap-2 mt-4">
              <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button type="submit" variant="primary">{editingId ? 'Update' : 'Add Medicine'}</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default ManageMedicines;
