import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Dialog from './Dialog.jsx';
import { ErrorMessage, Loading } from './Status.jsx';

export default function ShareDialog({ path, name, onClose }) {
  const [link, setLink] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api(path + '/share', { method: 'POST' })
      .then((data) => setLink(window.location.origin + '/shared/' + data.share_token))
      .catch((err) => setError(err.message));
  }, [path]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(link);
      setMessage('Link copied.');
    } catch {
      setMessage('Your browser did not allow copying. Select the link and copy it yourself.');
    }
  }

  async function handleStop() {
    try {
      await api(path + '/share', { method: 'DELETE' });
      onClose();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Dialog title="Share this shopping list" onClose={onClose}>
      <p>Anyone with this link can see the list and its prices. They cannot change it, and they do not see your answers.</p>
      <ErrorMessage>{error}</ErrorMessage>
      {link ? (
        <div className="share-link">
          <input aria-label="Link to the shopping list" readOnly value={link} onFocus={(event) => event.target.select()} />
          <button type="button" className="btn btn-primary" onClick={handleCopy}>Copy link</button>
        </div>
      ) : !error && <Loading>Making a link...</Loading>}
      <p className="field-hint" role="status">{message}</p>
      <div className="actions dialog-actions">
        {link && <a className="btn btn-secondary" target="_blank" rel="noreferrer" href={'https://wa.me/?text=' + encodeURIComponent(name + ' shopping list: ' + link)}>Send on WhatsApp</a>}
        {link && <button type="button" className="btn btn-danger-soft" onClick={handleStop}>Stop sharing</button>}
        <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
      </div>
    </Dialog>
  );
}
