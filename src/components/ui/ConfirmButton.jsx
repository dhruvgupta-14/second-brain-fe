import { useEffect, useState } from 'react';
import { Button } from './Button';

/** Click once to arm, again within 4 seconds to confirm. No pop-up needed. */
export function ConfirmButton({ onConfirm, children, confirmText = 'Tap again to confirm', variant = 'danger', ...props }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <Button
      variant={armed ? 'danger' : variant === 'danger' ? 'ghost' : variant}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else setArmed(true);
      }}
      {...props}
    >
      {armed ? confirmText : children}
    </Button>
  );
}
