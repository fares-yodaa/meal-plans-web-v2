import { useEffect, useState } from 'react';
import { api } from '../api.js';
import FilterChips from '../components/FilterChips.jsx';
import { useConfirm } from '../components/Dialog.jsx';
import UserDialog from '../components/UserDialog.jsx';
import { shortDate } from '../format.js';
import { useAuth } from '../AuthContext.jsx';

export default function UsersPage() {
  const { user } = useAuth();
  const [confirm, confirmDialog] = useConfirm();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);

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

  function replaceUser(changed) {
    setUsers((current) => current.map((item) => (item.id === changed.id ? { ...item, ...changed } : item)));
    setEditing(null);
  }

  async function run(work) {
    setBusy(true);
    setActionError('');
    try {
      await work();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleStatus(selected) {
    const status = selected.status === 'active' ? 'suspended' : 'active';
    if (status === 'suspended' && !(await confirm({ title: 'Suspend this account?', text: selected.name + ' will be signed out and cannot sign in until you reactivate the account. Nothing is deleted.', action: 'Suspend' }))) {
      return;
    }
    run(async () => replaceUser((await api('/api/users/' + selected.id, { method: 'PATCH', body: JSON.stringify({ status }) })).user));
  }

  async function handleDelete(selected) {
    if (!(await confirm({ title: 'Delete this account?', text: selected.name + ' and their meal plans will be removed. This cannot be undone.', action: 'Delete account' }))) {
      return;
    }
    run(async () => {
      await api('/api/users/' + selected.id, { method: 'DELETE' });
      setUsers((current) => current.filter((item) => item.id !== selected.id));
    });
  }

  const text = search.trim().toLowerCase();
  const shown = users.filter((item) => (filter === 'all' || item.role === filter) && (item.name + ' ' + item.email).toLowerCase().includes(text));

  return (
    <section className="users-page">
      {confirmDialog}
      {editing && <UserDialog user={editing} onClose={() => setEditing(null)} onSaved={replaceUser} />}
      <div className="page-header">
        <div>
          <h1>Users</h1>
          <p className="page-description">View and manage EatEase accounts.</p>
        </div>
      </div>
      {users.length > 0 && (
        <div className="table-tools">
          <input type="search" aria-label="Search users" placeholder="Search by name or email" value={search} onChange={(event) => setSearch(event.target.value)} />
          <FilterChips label="Role" options={[['all', 'All (' + users.length + ')'], ['shopper', 'Shoppers'], ['supermarket', 'Supermarkets'], ['admin', 'Admins']]} value={filter} onChange={setFilter} />
        </div>
      )}
      {actionError && <p className="error error-banner" role="alert">{actionError}</p>}
      {loading ? (
        <p className="status-message" role="status">Loading users...</p>
      ) : error ? (
        <p className="error error-banner" role="alert">{error}</p>
      ) : shown.length === 0 ? (
        <div className="card empty-state">
          <h2>No users found</h2>
          <p className="muted">Try another search or role.</p>
        </div>
      ) : (
        <div className="card table-wrapper users-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th className="wide-only">Plans</th>
                <th className="wide-only">Joined</th>
                <th>Status</th>
                <th className="users-action">Action</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((item) => (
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
                  <td className="wide-only" data-label="Plans">{item.plan_count}</td>
                  <td className="wide-only" data-label="Joined">{shortDate(item.created_at)}</td>
                  <td data-label="Status"><span className={item.status === 'suspended' ? 'badge badge-warning role-badge' : 'badge role-badge'}>{item.status}</span></td>
                  <td data-label="Action" className="users-action">
                    {item.id === user.id ? (
                      <span className="users-current">You</span>
                    ) : (
                      <div className="actions table-actions">
                        <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => setEditing(item)} aria-label={'Edit role of ' + item.name}>Edit role</button>
                        <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => handleStatus(item)} aria-label={(item.status === 'active' ? 'Suspend ' : 'Reactivate ') + item.name}>
                          {item.status === 'active' ? 'Suspend' : 'Reactivate'}
                        </button>
                        <button type="button" className="btn btn-danger-soft" disabled={busy} onClick={() => handleDelete(item)} aria-label={'Delete ' + item.name}>Delete</button>
                      </div>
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
