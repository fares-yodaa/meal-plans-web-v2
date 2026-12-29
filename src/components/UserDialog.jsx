import { useState } from 'react';
import { api } from '../api.js';
import { PickOne } from './Choices.jsx';
import Dialog from './Dialog.jsx';
import SaveForm from './SaveForm.jsx';

const roles = [['shopper', 'Shopper'], ['supermarket', 'Supermarket'], ['admin', 'Admin']];

export default function UserDialog({ user, onClose, onSaved }) {
  const [role, setRole] = useState(user.role);

  async function handleSave() {
    const data = await api('/api/users/' + user.id, { method: 'PATCH', body: JSON.stringify({ role }) });
    onSaved(data.user);
  }

  return (
    <Dialog title={'Change the role of ' + user.name} onClose={onClose}>
      <SaveForm onSave={handleSave} label="Save role" onCancel={onClose}>
        <PickOne name="role" legend="Role" hint="Admins can manage every user, supermarket and recipe." options={roles} value={role} onChange={(event) => setRole(event.target.value)} />
      </SaveForm>
    </Dialog>
  );
}
