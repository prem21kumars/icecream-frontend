import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string | number;
  size?: 'sm' | 'md' | 'lg' | 'xl' | string;
  closeOnBackdropClick?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth,
  size,
  closeOnBackdropClick = false,
}) => {
  const computedMaxWidth = maxWidth || (
    size === 'sm' ? '450px' :
    size === 'md' ? '600px' :
    size === 'lg' ? '800px' :
    size === 'xl' ? '1000px' : '600px'
  );
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      onClick={closeOnBackdropClick ? onClose : undefined}
    >
      <div
        className="modal-card"
        style={{ width: '100%', maxWidth: computedMaxWidth }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="card-bms-header">
          <div>
            <h5 className="card-bms-title">{title}</h5>
            {subtitle && <p className="text-muted small mb-0">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="btn btn-sm btn-light border-0 rounded-circle p-1"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>
        <div className="card-bms-body overflow-auto" style={{ maxHeight: 'calc(90vh - 130px)' }}>
          {children}
        </div>
        {footer && (
          <div className="p-3 border-top bg-light d-flex justify-content-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

