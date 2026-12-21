import { Modal } from '../Modal/Modal'
import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import { classNames } from '../../../utils/classNames'
import './ConfirmModal.css'

export function ConfirmModal({
  isOpen,
  onCancel,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Batal',
  tone = 'danger',
  icon = 'alert',
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={
        <>
          <span className={classNames('confirm-modal__icon', `confirm-modal__icon--${tone}`)}>
            <Icon name={icon} size={24} />
          </span>
          {title}
        </>
      }
      description={description}
      size="sm"
      align="center"
      showCloseButton={false}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  )
}
