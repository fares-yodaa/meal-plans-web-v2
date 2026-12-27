import { useEffect, useRef, useState } from 'react';

export default function Dialog({ title, onClose, children }) {
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  function handleCancel(event) {
    event.preventDefault();
    onClose?.();
  }

  return (
    <dialog ref={dialog} className="dialog" aria-labelledby="dialog-title" onCancel={handleCancel}>
      <h2 id="dialog-title">{title}</h2>
      {children}
    </dialog>
  );
}

export function useConfirm() {
  const [question, setQuestion] = useState(null);

  function confirm(details) {
    return new Promise((resolve) => setQuestion({ ...details, resolve }));
  }

  function answer(value) {
    question.resolve(value);
    setQuestion(null);
  }

  const dialog = question && (
    <Dialog title={question.title} onClose={() => answer(false)}>
      <p>{question.text}</p>
      <div className="actions dialog-actions">
        <button type="button" className="btn btn-secondary" onClick={() => answer(false)}>Cancel</button>
        <button type="button" className="btn btn-primary" onClick={() => answer(true)}>{question.action}</button>
      </div>
    </Dialog>
  );

  return [confirm, dialog];
}
