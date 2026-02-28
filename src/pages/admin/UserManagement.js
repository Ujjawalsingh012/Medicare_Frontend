import React, { useState, useEffect } from 'react';
import { Card, Table, Badge, Button, Form, Spinner, InputGroup } from 'react-bootstrap';
import { FiSearch } from 'react-icons/fi';
import { adminAPI } from '../../api/services';
import { toast } from 'react-toastify';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => { fetchUsers(); }, []);

  useEffect(() => {
    let result = users;
    if (search) result = result.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));
    if (roleFilter) result = result.filter(u => u.role === roleFilter);
    setFiltered(result);
  }, [users, search, roleFilter]);

  const fetchUsers = () => {
    setLoading(true);
    adminAPI.getUsers()
      .then(res => { setUsers(res.data.data || []); })
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };

  const handleToggle = async (userId, name, currentStatus) => {
    if (!window.confirm(`${currentStatus ? 'Block' : 'Unblock'} user "${name}"?`)) return;
    try {
      await adminAPI.toggleUser(userId);
      toast.success(`User ${currentStatus ? 'blocked' : 'unblocked'} successfully`);
      fetchUsers();
    } catch { toast.error('Action failed'); }
  };

  const roleColor = { ADMIN: 'danger', MEDICAL_TEAM: 'warning', CUSTOMER: 'success' };

  return (
    <div>
      <h4 className="fw-bold mb-4">👥 User Management</h4>
      <Card className="shadow-sm border-0 rounded-4 mb-3">
        <Card.Body>
          <div className="row g-3">
            <div className="col-md-6">
              <InputGroup>
                <InputGroup.Text><FiSearch /></InputGroup.Text>
                <Form.Control placeholder="Search by name or email" value={search} onChange={e => setSearch(e.target.value)} />
              </InputGroup>
            </div>
            <div className="col-md-3">
              <Form.Select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
                <option value="">All Roles</option>
                <option value="CUSTOMER">Customer</option>
                <option value="MEDICAL_TEAM">Medical Team</option>
                <option value="ADMIN">Admin</option>
              </Form.Select>
            </div>
            <div className="col-md-3 d-flex align-items-center">
              <span className="text-muted small">{filtered.length} users found</span>
            </div>
          </div>
        </Card.Body>
      </Card>
      <Card className="shadow-sm border-0 rounded-4">
        {loading ? <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div> : (
          <Table responsive hover className="mb-0">
            <thead className="table-light">
              <tr><th>#</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Action</th></tr>
            </thead>
            <tbody>
              {filtered.map((user, i) => (
                <tr key={user.id}>
                  <td className="text-muted">{i + 1}</td>
                  <td className="fw-semibold">{user.name}</td>
                  <td className="text-muted small">{user.email}</td>
                  <td><Badge bg={roleColor[user.role] || 'secondary'}>{user.role}</Badge></td>
                  <td><Badge bg={user.active ? 'success' : 'secondary'}>{user.active ? 'Active' : 'Blocked'}</Badge></td>
                  <td className="text-muted small">{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Button
                      size="sm"
                      variant={user.active ? 'outline-danger' : 'outline-success'}
                      onClick={() => handleToggle(user.id, user.name, user.active)}
                    >
                      {user.active ? 'Block' : 'Unblock'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
};

export default UserManagement;
