import React from 'react';
import { Modal } from './Modal';
import { AlertTriangle } from 'lucide-react';

interface DuplicateEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string | null;
  field?: string;
  value?: string;
}

export const DuplicateEntryModal: React.FC<DuplicateEntryModalProps> = ({
  isOpen,
  onClose,
  message,
  field,
  value,
}) => {
  const displayMsg =
    message ||
    (field && value
      ? `A record with the ${field} "${value}" already exists in the system. Duplicate entries are not permitted.`
      : 'This record already exists in the database. Please check your input and try again.');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Duplicate Entry"
      maxWidth="460px"
      footer={
        <button type="button" className="btn btn-sm btn-danger px-4" onClick={onClose}>
          Understood & Close
        </button>
      }
    >
      <div className="d-flex gap-3 align-items-start py-2">
        <div
          className="p-2 rounded-circle bg-danger-subtle text-danger d-flex align-items-center justify-content-center"
          style={{ width: 48, height: 48, flexShrink: 0 }}
        >
          <AlertTriangle size={26} />
        </div>
        <div className="flex-grow-1">
          <div className="badge bg-danger-subtle text-danger border border-danger-subtle fw-semibold px-2 py-1 mb-2">
            Validation Error: Duplicate Record
          </div>
          <p className="mb-0 text-dark" style={{ fontSize: '0.92rem', lineHeight: '1.5' }}>
            {displayMsg}
          </p>
        </div>
      </div>
    </Modal>
  );
};
