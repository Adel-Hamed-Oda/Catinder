import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

export interface PopupProps {
  open: boolean;
  title?: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  children: ReactNode;
}

const POPUP_WIDTH = 250;

export default function Popup({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  children,
}: PopupProps) {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  });

  useLayoutEffect(() => {
    if (!open) return undefined;

    function updatePosition() {
      const el = anchorRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const preferredLeft = rect.right - POPUP_WIDTH;
      const clampedLeft = Math.max(
        12,
        Math.min(preferredLeft, window.innerWidth - POPUP_WIDTH - 12)
      );
      setCoords({
        top: rect.bottom + 10,
        left: clampedLeft,
      });
    }

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    function handleOutsideClick(e: MouseEvent) {
      const target = e.target as Node;
      if (
        !anchorRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      ) {
        onCancel();
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onCancel();
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onCancel]);

  const popoverStyle: CSSProperties = {
    position: 'fixed',
    top: `${coords.top}px`,
    left: `${coords.left}px`,
    width: `${POPUP_WIDTH}px`,
    zIndex: 9999,
  };

  return (
    <div className="popup-anchor" ref={anchorRef}>
      {children}

      {open &&
        createPortal(
          <div
            ref={popoverRef}
            className="popup-popover"
            style={popoverStyle}
            role="dialog"
            aria-modal="false"
          >
            {title && <h3 className="popup-title">{title}</h3>}
            <p className="popup-message">{message}</p>

            <div className="popup-actions">
              <button
                type="button"
                className="btn btn-secondary popup-btn"
                onClick={onCancel}
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                className="btn btn-primary popup-btn"
                onClick={onConfirm}
              >
                {confirmLabel}
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
