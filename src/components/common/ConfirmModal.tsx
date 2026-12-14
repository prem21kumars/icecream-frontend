import React from 'react';
import { Modal } from './Modal';
import { AlertCircle } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
  confirmVariant?: 'danger' | 'warning' | 'primary' | string;
  isConfirming?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm Action',
  cancelLabel = 'Cancel',
  variant = 'danger',
  confirmVariant,
  isConfirming = false,
}) => {
  const activeVariant = (confirmVariant as any) || variant;
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidth="450px"
      footer={
        <>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onClose} disabled={isConfirming}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn btn-sm btn-${activeVariant}`}
            onClick={onConfirm}
            disabled={isConfirming}
          >
            {isConfirming ? 'Processing...' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="d-flex gap-3 align-items-start py-2">
        <div
          className={`p-2 rounded-circle bg-${activeVariant}-subtle text-${activeVariant} d-flex align-items-center justify-content-center`}
          style={{ width: 44, height: 44, flexShrink: 0 }}
        >
          <AlertCircle size={24} />
        </div>
        <div>
          <p className="mb-0 text-secondary" style={{ fontSize: '0.9rem', lineHeight: '1.5' }}>
            {message}
          </p>
        </div>
      </div>
    </Modal>
  );
};

