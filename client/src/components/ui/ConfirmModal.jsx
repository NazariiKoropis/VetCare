// Components
import Button from '@ui/Button.jsx'
import Modal from '@ui/Modal.jsx'

function ConfirmModal({
	isOpen,
	open,
	onClose,
	onConfirm,
	title = 'Підтвердження дії',
	description,
	confirmText = 'Підтвердити',
	cancelText = 'Скасувати',
	danger = false,
	loading = false,
	children,
}) {
	const handleSafeClose = () => {
		if (!loading && typeof onClose === 'function') {
			onClose()
		}
	}

	return (
		<Modal
			isOpen={isOpen}
			open={open}
			onClose={handleSafeClose}
			title={title}
			size="sm"
			closeOnBackdrop={!loading}
			closeOnEscape={!loading}
			footer={
				<>
					<Button
						variant="outline"
						onClick={handleSafeClose}
						disabled={loading}
					>
						{cancelText}
					</Button>
					<Button
						variant={danger ? 'danger' : 'primary'}
						onClick={onConfirm}
						loading={loading}
					>
						{confirmText}
					</Button>
				</>
			}
		>
			{description ? (
				<p className="text-sm leading-relaxed text-ink-muted">{description}</p>
			) : null}
			{children}
		</Modal>
	)
}

export default ConfirmModal
