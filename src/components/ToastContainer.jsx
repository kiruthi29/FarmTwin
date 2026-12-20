import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useFarm } from '../context/FarmContext';

export default function ToastContainer() {
  const { toasts } = useFarm();
  if (!toasts.length) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <div className="toast" key={toast.id}>
          <CheckCircle2 size={16} style={{ color: '#52B788', flexShrink: 0 }} />
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
