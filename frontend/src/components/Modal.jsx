import { IconClose } from './Icons.jsx';
import './Modal.css';

export default function Modal({ open, onClose, title, dark, width = 720, children, footer }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ width }} onClick={(e) => e.stopPropagation()}>
        {title && (
          <div className={'modal-head' + (dark ? ' modal-head-dark' : '')}>
            <div className="modal-head-title">{title}</div>
            <button className="modal-close" onClick={onClose} aria-label="Close">
              <IconClose width={16} height={16} />
            </button>
          </div>
        )}
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}
