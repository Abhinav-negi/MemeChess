'use client';

import { useEffect, useState } from 'react';

/** Destructive action that needs a second click within 3 s, so a stray tap can't end a game. */
export default function ConfirmButton({ onConfirm, confirm = true, label, confirmLabel, className }) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);

  return (
    <button
      className={`${className} ${armed ? 'confirm-armed' : ''}`}
      onClick={() => {
        if (!confirm || armed) {
          setArmed(false);
          onConfirm();
        } else setArmed(true);
      }}
    >
      {armed ? confirmLabel : label}
    </button>
  );
}
