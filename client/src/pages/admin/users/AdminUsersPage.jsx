// External libraries
import { useState } from 'react'
import toast from 'react-hot-toast'
import {
	Mail,
	Phone,
	Plus,
	RefreshCw,
	Search,
	ShieldCheck,
	Trash2,
	Users,
	X,
} from 'lucide-react'

// API & hooks
import { useDebounce } from '@hooks/useDebounce.js'
import { useDeleteUser, useUsers } from '@hooks/useUsers.js'

// State & schemas
import { useAuthStore } from '@store/auth.store.js'

// Constants, config & utils
import { ROLES, ROLE_LABELS } from '@constants/roles.js'
import { formatDate } from '@utils/formatters.js'
import { getErrorMessage } from '@utils/get-error-message.js'

// Components
import ChangeRoleModal from '@pages/admin/users/sections/ChangeRoleModal.jsx'
import UserFormModal from '@pages/admin/users/sections/UserFormModal.jsx'
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'
import ConfirmModal from '@ui/ConfirmModal.jsx'
import EmptyState from '@ui/EmptyState.jsx'
import Input from '@ui/Input.jsx'
import PageSizeSelect from '@ui/PageSizeSelect.jsx'
import Pagination from '@ui/Pagination.jsx'
import Select from '@ui/Select.jsx'

const ROLE_OPTIONS = [
	{ value: ROLES.CLIENT, label: ROLE_LABELS[ROLES.CLIENT] || 'Клієнт' },
	{ value: ROLES.VET, label: ROLE_LABELS[ROLES.VET] || 'Ветеринар' },
	{ value: ROLES.ADMIN, label: ROLE_LABELS[ROLES.ADMIN] || 'Адміністратор' },
]

const PAGE_LIMIT_OPTIONS = [12, 24, 48]

function AdminUsersPage() {
	const currentUserId = useAuthStore((state) => state.user?.id)

	const [searchInput, setSearchInput] = useState('')
	const [role, setRole] = useState('')
	const [page, setPage] = useState(1)
	const [limit, setLimit] = useState(12)

	const [isCreateOpen, setIsCreateOpen] = useState(false)
	const [roleEditingUser, setRoleEditingUser] = useState(null)
	const [deletingUser, setDeletingUser] = useState(null)

	const debouncedSearch = useDebounce(searchInput, 250)
	const deleteUserMutation = useDeleteUser()

	const handleConfirmDelete = async () => {
		if (!deletingUser?.id) return
		try {
			const response = await deleteUserMutation.mutateAsync(deletingUser.id)
			toast.success(response?.message || 'Користувача видалено')
			setDeletingUser(null)
		} catch (err) {
			if (err?.response?.status === 409) {
				toast.error(
					'Неможливо видалити користувача, який має повʼязані записи на прийом або медичні картки.'
				)
			} else {
				toast.error(getErrorMessage(err, 'Не вдалося видалити користувача.'))
			}
		}
	}

	const {
		data: usersResponse,
		isPending,
		isError,
		error,
		refetch,
	} = useUsers({
		page,
		limit,
		search: debouncedSearch.trim() || undefined,
		role: role || undefined,
		sortBy: 'createdAt',
		sortOrder: 'desc',
	})

	const users = usersResponse?.data?.users ?? []
	const pagination = usersResponse?.data?.pagination ?? {
		page: 1,
		total: 0,
		totalPages: 1,
	}

	return (
		<div className="mx-auto max-w-6xl space-y-6">
			<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<div className="space-y-1.5">
					<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
						Користувачі
					</h1>
					<p className="text-sm text-ink-muted">
						Зареєстровані клієнти, ветеринари та адміністратори клініки.
					</p>
				</div>

				<Button
					leftIcon={<Plus className="h-4 w-4" />}
					onClick={() => setIsCreateOpen(true)}
				>
					Створити користувача
				</Button>
			</div>

			<Card padding="md" className="space-y-3">
				<div className="grid grid-cols-1 gap-3 md:grid-cols-12">
					<div className="relative md:col-span-6">
						<Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint" />
						<Input
							placeholder="Пошук за імʼям або email..."
							value={searchInput}
							onChange={(e) => {
								setSearchInput(e.target.value)
								setPage(1)
							}}
							className="pl-10 pr-9"
						/>
						{searchInput ? (
							<button
								type="button"
								onClick={() => {
									setSearchInput('')
									setPage(1)
								}}
								aria-label="Очистити"
								className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-ink-faint hover:text-ink"
							>
								<X className="h-3.5 w-3.5" />
							</button>
						) : null}
					</div>

					<div className="md:col-span-3">
						<Select
							placeholder="Усі ролі"
							options={ROLE_OPTIONS}
							value={role}
							onChange={(e) => {
								setRole(e.target.value)
								setPage(1)
							}}
						/>
					</div>

					<div className="flex items-center justify-between gap-2 md:col-span-3 md:justify-end">
						<span className="text-xs text-ink-muted tabular-nums">
							Усього: <strong className="text-ink">{pagination.total}</strong>
						</span>
						<PageSizeSelect
							value={limit}
							options={PAGE_LIMIT_OPTIONS}
							onChange={(nextLimit) => {
								setLimit(nextLimit)
								setPage(1)
							}}
						/>
					</div>
				</div>
			</Card>

			{isPending ? (
				<Card className="h-48 animate-pulse bg-subtle/60" />
			) : isError ? (
				<Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
					<p className="text-sm text-ink-muted">
						{getErrorMessage(error, 'Не вдалося завантажити користувачів.')}
					</p>
					<Button
						variant="outline"
						size="sm"
						leftIcon={<RefreshCw className="h-4 w-4" />}
						onClick={() => refetch()}
					>
						Повторити
					</Button>
				</Card>
			) : users.length === 0 ? (
				<EmptyState
					icon={Users}
					title="Користувачів не знайдено"
					description="Спробуйте змінити пошуковий запит або фільтр за роллю."
				/>
			) : (
				<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
					{users.map((user) => {
						const fullName =
							[user.firstName, user.lastName].filter(Boolean).join(' ').trim() ||
							user.email
						const isSelf = currentUserId === user.id

						return (
							<Card key={user.id} padding="md" className="flex flex-col gap-2.5">
								<div className="flex items-start justify-between gap-2">
									<div className="min-w-0">
										<h2 className="truncate text-base font-bold text-ink">
											{fullName}
											{isSelf ? (
												<span className="ml-1.5 text-xs font-medium text-ink-faint">
													(ви)
												</span>
											) : null}
										</h2>
										<p className="text-xs text-ink-faint tabular-nums">
											Зареєстровано: {formatDate(user.createdAt)}
										</p>
									</div>
									<Badge
										variant={user.role === ROLES.ADMIN ? 'primary' : 'neutral'}
										size="sm"
									>
										{ROLE_LABELS[user.role] || user.role}
									</Badge>
								</div>

								<div className="space-y-1 text-xs text-ink-muted">
									<p className="flex items-center gap-1.5">
										<Mail className="h-3.5 w-3.5 text-ink-faint" />
										<span className="truncate">{user.email}</span>
									</p>
									<p className="flex items-center gap-1.5 tabular-nums">
										<Phone className="h-3.5 w-3.5 text-ink-faint" />
										<span>{user.phone || 'Телефон не вказано'}</span>
									</p>
									{user.veterinarian?.specialization ? (
										<p className="text-ink-muted">
											Спеціалізація:{' '}
											<strong className="text-ink">
												{user.veterinarian.specialization}
											</strong>
										</p>
									) : null}
								</div>

								<div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2.5">
									<div className="flex flex-wrap gap-3 text-xs text-ink-muted tabular-nums">
										<span>
											Тварин:{' '}
											<strong className="text-ink">
												{user._count?.pets ?? 0}
											</strong>
										</span>
										<span>
											Відгуків:{' '}
											<strong className="text-ink">
												{user._count?.reviews ?? 0}
											</strong>
										</span>
									</div>

									<div className="flex items-center gap-1">
										<Button
											size="sm"
											variant="outline"
											disabled={isSelf}
											title={
												isSelf
													? 'Неможливо змінити власну роль'
													: undefined
											}
											leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
											onClick={() => setRoleEditingUser(user)}
										>
											Змінити роль
										</Button>

										<Button
											size="sm"
											variant="ghost"
											disabled={isSelf}
											title={
												isSelf
													? 'Неможливо видалити власний акаунт'
													: undefined
											}
											aria-label={`Видалити ${fullName}`}
											onClick={() => setDeletingUser(user)}
											className="text-danger hover:bg-danger-soft hover:text-danger"
										>
											<Trash2 className="h-4 w-4" />
										</Button>
									</div>
								</div>
							</Card>
						)
					})}
				</div>
			)}

			<Pagination
				page={pagination.page}
				totalPages={pagination.totalPages}
				onPageChange={setPage}
			/>

			<UserFormModal
				isOpen={isCreateOpen}
				onClose={() => setIsCreateOpen(false)}
			/>

			<ChangeRoleModal
				isOpen={Boolean(roleEditingUser)}
				onClose={() => setRoleEditingUser(null)}
				user={roleEditingUser}
			/>

			<ConfirmModal
				isOpen={Boolean(deletingUser)}
				onClose={() => setDeletingUser(null)}
				onConfirm={handleConfirmDelete}
				title="Видалити користувача?"
				description={`Ви впевнені, що хочете видалити акаунт «${
					deletingUser
						? [deletingUser.firstName, deletingUser.lastName]
								.filter(Boolean)
								.join(' ')
								.trim() || deletingUser.email
						: ''
				}»?`}
				confirmText="Видалити"
				danger
				loading={deleteUserMutation.isPending}
			/>
		</div>
	)
}

export default AdminUsersPage