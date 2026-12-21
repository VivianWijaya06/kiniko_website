import { Modal } from '../Modal/Modal'
import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import './SendToTvModal.css'

export function SendToTvModal({ quizSet, device, isSending, onClose, onConfirm }) {
  if (!quizSet) return null

  const details = [
    { label: 'Mata Pelajaran', value: quizSet.subject.label },
    { label: 'Kelas', value: quizSet.grade.short },
    { label: 'Mode Permainan', value: quizSet.mode.label },
    { label: 'Jumlah Soal', value: `${quizSet.questionCount} Soal` },
  ]

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Kirim quiz set ke ${device.name}?`}
      description="Quiz set akan masuk antrean di semua layar KINIKO yang sedang terhubung."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSending}>
            Batal
          </Button>
          <Button icon="send" onClick={onConfirm} isLoading={isSending}>
            {isSending ? 'Mengirim…' : 'Kirim Quiz Set'}
          </Button>
        </>
      }
    >
      <div className="send-tv__device">
        <span className="send-tv__device-icon">
          <Icon name="tv" size={24} />
        </span>
        <div className="send-tv__device-text">
          <strong>{device.name}</strong>
          <span>{device.location}</span>
        </div>
        <span className="send-tv__device-status">
          <i aria-hidden="true" /> Terhubung
        </span>
      </div>

      <div className="send-tv__summary">
        <p className="send-tv__summary-title">{quizSet.title}</p>
        <dl className="send-tv__grid">
          {details.map((item) => (
            <div key={item.label} className="send-tv__cell">
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Modal>
  )
}
