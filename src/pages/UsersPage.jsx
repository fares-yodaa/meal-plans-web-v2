import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function UsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    async function loadUsers() {
      try {
        const data = await api('/api/users');
        setUsers(data.users);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
  }, []);

  async function handleDelete(selected) {
    if (!window.confirm('Delete ' + selected.name + ' and their meal plans?')) {
      return;
    }

    setDeleting(selected.id);
    setDeleteError('');
    try {
      await api('/api/users/' + selected.id, { method: 'DELETE' });
      setUsers((current) => current.filter((item) => item.id !== selected.id));
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <section className="users-page">
      <div className="page-header">
        <div>
          <h1>Users</h1>
          <p className="page-description">View and manage EatEase accounts.</p>
        </div>
        {!loading && !error && (
          <span className="badge">{users.length} {users.length === 1 ? 'user' : 'users'}</span>
        )}
      </div>
      {deleteError && <p className="error error-banner" role="alert">{deleteError}</p>}
      {loading ? (
        <p className="status-message" role="status">Loading users...</p>
      ) : error ? (
        <p className="error error-banner" role="alert">{error}</p>
      ) : users.length === 0 ? (
        <div className="card empty-state">
          <h2>No users found</h2>
          <p className="muted">Registered accounts will appear here.</p>
        </div>
      ) : (
        <div className="card table-wrapper users-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th className="users-action">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((item) => (
                <tr key={item.id}>
                  <td data-label="Name">
                    <span className="users-name">
                      <span className="users-avatar" aria-hidden="true">{(item.name || '?').trim().charAt(0).toUpperCase()}</span>
                      <span>{item.name}</span>
                    </span>
                  </td>
                  <td data-label="Email"><span className="users-email">{item.email}</span></td>
                  <td data-label="Role">
                    <span className={item.role === 'admin' ? 'badge role-badge role-admin' : 'badge role-badge'}>{item.role}</span>
                  </td>
                  <td data-label="Action" className="users-action">
                    {item.id === user.id ? (
                      <span className="users-current">You</span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-danger-soft"
                        disabled={deleting !== null}
                        onClick={() => handleDelete(item)}
                      >
                        {deleting === item.id ? 'Deleting...' : 'Delete'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
