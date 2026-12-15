import React from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'

const ConfirmPopup = ({ title, message, confirmText = 'Confirm', cancelText = 'Keep it', danger = false, busy = false, onConfirm, onCancel }) => (
    <Modal
        title={title}
        size="sm"
        onClose={onCancel}
        footer={
            <>
                <Button variant="outline" onClick={onCancel} disabled={busy}>{cancelText}</Button>
                <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} disabled={busy}>{busy ? 'Please wait...' : confirmText}</Button>
            </>
        }
    >
        <p className="text-sm text-muted-foreground">{message}</p>
    </Modal>
)

export default ConfirmPopup