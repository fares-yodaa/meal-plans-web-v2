import { useState } from 'react';
import { api, downloadFile } from '../api.js';
import { count } from '../format.js';
import Dialog from './Dialog.jsx';
import { ErrorMessage } from './Status.jsx';

const SHOWN_ERRORS = 8;

export default function ImportDialog({ onClose, onImported }) {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [rows, setRows] = useState([]);
  const [result, setResult] = useState(null);

  async function handleImport() {
    setBusy(true);
    setError('');
    setRows([]);
    try {
      const data = await api('/api/my-store/products/import', { method: 'POST', body: await file.text(), headers: { 'Content-Type': 'text/csv' } });
      setResult(data);
      onImported();
    } catch (err) {
      setError(err.message);
      setRows(err.data?.errors || []);
    } finally {
      setBusy(false);
    }
  }

  async function handleTemplate() {
    setError('');
    try {
      await downloadFile('/api/my-store/products/template.csv', 'eatease-products.csv');
    } catch (err) {
      setError(err.message);
    }
  }

  if (result) {
    return (
      <Dialog title="Products imported" onClose={onClose}>
        <p role="status">{count(result.added, 'product')} added and {count(result.updated, 'product')} updated.</p>
        <div className="actions dialog-actions"><button type="button" className="btn btn-primary" onClick={onClose}>Done</button></div>
      </Dialog>
    );
  }

  return (
    <Dialog title="Import products from a CSV file" onClose={onClose}>
      <p>Use one row for each product. A product name you already have is updated with the new price and stock. If one row is wrong, nothing is imported.</p>
      <button type="button" className="btn btn-secondary" onClick={handleTemplate}>Download the template</button>
      <div className="field import-file">
        <label htmlFor="csv-file">CSV file</label>
        <input id="csv-file" type="file" accept=".csv,text/csv" onChange={(event) => { setFile(event.target.files[0] || null); setError(''); setRows([]); }} />
      </div>
      <ErrorMessage>{error}</ErrorMessage>
      {rows.length > 0 && (
        <ul className="import-errors">
          {rows.slice(0, SHOWN_ERRORS).map((row) => <li key={row.line}>Line {row.line}: {row.message}</li>)}
          {rows.length > SHOWN_ERRORS && <li>And {rows.length - SHOWN_ERRORS} more.</li>}
        </ul>
      )}
      <div className="actions dialog-actions">
        <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>Cancel</button>
        <button type="button" className="btn btn-primary" onClick={handleImport} disabled={!file || busy}>{busy ? 'Importing...' : 'Import'}</button>
      </div>
    </Dialog>
  );
}
