import { useState } from 'react';
import { ErrorMessage } from './Status.jsx';

// A form with one save button. onSave throws an Error with the message to show when something is wrong.
export default function SaveForm({ onSave, savedText = 'Your changes are saved.', label = 'Save changes', busy = false, onCancel, children }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await onSave();
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} onChange={() => setSaved(false)} noValidate>
      {children}
      <ErrorMessage>{error}</ErrorMessage>
      {saved && <p className="alert alert-success" role="status">{savedText}</p>}
      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={saving || busy}>{saving ? 'Saving...' : label}</button>
        {onCancel && <button type="button" className="btn btn-secondary" disabled={saving} onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
