import { useRef } from 'react';
import Icon from './Icon.jsx';

// The one edit window of the planner: a modal side sheet that keeps Tab inside and closes on Escape or the scrim.
export default function Sheet({ titleId, title, onClose, children }) {
  const sheet = useRef(null);

  function onKeyDown(event) {
    if (event.key === 'Escape') return onClose();
    if (event.key !== 'Tab') return;
    const items = sheet.current.querySelectorAll('input, button, textarea');
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === sheet.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <>
      <div className="shw" onClick={onClose} />
      <div ref={sheet} className="sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} onKeyDown={onKeyDown}>
        <div className="shh">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="ib" aria-label="Close" title="Close" onClick={onClose}>
            <Icon>
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </Icon>
          </button>
        </div>
        {children}
      </div>
    </>
  );
}
