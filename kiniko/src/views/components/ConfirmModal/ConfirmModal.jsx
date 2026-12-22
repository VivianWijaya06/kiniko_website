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
  isLoading = false,
  loadingLabel,
}) {
  const handleCancel = () => {
    if (!isLoading) onCancel()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCancel}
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
          <Button variant="secondary" onClick={handleCancel} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} isLoading={isLoading}>
            {isLoading ? (loadingLabel ?? `${confirmLabel}…`) : confirmLabel}
          </Button>
        </>
      }
    />
  )
}
