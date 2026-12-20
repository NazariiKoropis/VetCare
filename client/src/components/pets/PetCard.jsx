// External libraries
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarPlus, ChevronRight, Pencil, Scale, Trash2 } from 'lucide-react'

// Constants, config & utils
import {
	PET_GENDER_LABELS,
	getPetSpeciesTheme,
	getPetSpeciesThemeProps,
} from '@constants/pets.js'
import { ROUTES } from '@constants/routes.js'
import { cn } from '@utils/cn.js'
import { formatDate } from '@utils/formatters.js'
import { getMediaUrl } from '@utils/media-url.js'

// Components
import Badge from '@ui/Badge.jsx'
import Button from '@ui/Button.jsx'
import Card from '@ui/Card.jsx'

const getPetInitials = (name) => {
	const cleaned = String(name || '').trim()
	if (!cleaned) return 'ТВ'
	return cleaned.slice(0, 2).toUpperCase()
}

const getUkrainianPlural = (count, one, few, many) => {
	const mod100 = count % 100
	if (mod100 >= 11 && mod100 <= 14) return many
	const mod10 = count % 10
	if (mod10 === 1) return one
	if (mod10 >= 2 && mod10 <= 4) return few
	return many
}

const formatPetAge = (birthDate) => {
	if (!birthDate) return ''
	const parsed = new Date(birthDate)
	if (Number.isNaN(parsed.getTime())) return ''

	const now = new Date()
	let totalMonths =
		(now.getUTCFullYear() - parsed.getUTCFullYear()) * 12 +
		(now.getUTCMonth() - parsed.getUTCMonth())

	if (now.getUTCDate() < parsed.getUTCDate()) {
		totalMonths -= 1
	}

	if (totalMonths < 1) return 'Менше місяця'
	if (totalMonths < 12) {
		return `${totalMonths} ${getUkrainianPlural(totalMonths, 'місяць', 'місяці', 'місяців')}`
	}

	const years = Math.floor(totalMonths / 12)
	return `${years} ${getUkrainianPlural(years, 'рік', 'роки', 'років')}`
}

function PetCard({
	pet,
	onEdit,
	onDelete,
	onBook,
	showActions = true,
	compact = false,
	enableThemeCursor = true,
	className,
	...props
}) {
	const navigate = useNavigate()
	const [failedPhotoUrl, setFailedPhotoUrl] = useState(null)

	const petId = pet?.id || ''
	const detailPath = petId
		? `${ROUTES.CLIENT.PETS}/${encodeURIComponent(petId)}`
		: ROUTES.CLIENT.PETS

	const resolvedPhotoUrl = getMediaUrl(pet?.photoUrl)
	const showPhoto =
		Boolean(resolvedPhotoUrl) && failedPhotoUrl !== resolvedPhotoUrl

	const species = pet?.species
	const speciesTheme = getPetSpeciesTheme(species)
	const themeProps = getPetSpeciesThemeProps(species, {
		enableCursor: enableThemeCursor,
	})
	const speciesName = species?.name || speciesTheme.label
	const ageText = formatPetAge(pet?.birthDate)
	const genderLabel = PET_GENDER_LABELS[pet?.gender] || ''

	if (compact) {
		return (
			<Card
				padding="sm"
				hover
				{...themeProps}
				onClick={() => navigate(detailPath)}
				role="link"
				tabIndex={0}
				aria-label={`Відкрити профіль ${pet?.name || 'тварини'}`}
				onKeyDown={(event) => {
					if (event.key === 'Enter' || event.key === ' ') {
						event.preventDefault()
						navigate(detailPath)
					}
				}}
				className={cn(
					'species-theme-hover group flex h-full items-center gap-3.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
					className
				)}
				{...props}
			>
				<div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-xs">
					{showPhoto ? (
						<img
							src={resolvedPhotoUrl}
							alt={pet?.name || 'Фото тварини'}
							loading="lazy"
							onError={() => setFailedPhotoUrl(resolvedPhotoUrl)}
							className="h-full w-full object-cover"
						/>
					) : (
						<span className="flex h-full w-full items-center justify-center bg-surface">
							{speciesTheme.iconDataUri ? (
								<img
									src={speciesTheme.iconDataUri}
									alt=""
									aria-hidden="true"
									className="h-7 w-7"
								/>
							) : (
								<span
									className="text-sm font-bold"
									style={{ color: speciesTheme.accent }}
								>
									{getPetInitials(pet?.name)}
								</span>
							)}
						</span>
					)}
				</div>

				<div className="min-w-0 flex-1 rounded-xl bg-surface/70 px-2.5 py-1.5 backdrop-blur-[1px]">
					<h3 className="truncate text-base font-bold leading-snug tracking-tight text-ink transition-colors group-hover:text-primary">
						{pet?.name || 'Без клички'}
					</h3>

					<div className="mt-1 flex flex-wrap items-center gap-1.5">
						<Badge
							variant="primary"
							size="sm"
						>
							{speciesName}
						</Badge>
						{pet?.breed ? (
							<span className="truncate text-xs text-ink-muted">
								{pet.breed}
							</span>
						) : ageText ? (
							<span className="truncate text-xs text-ink-muted tabular-nums">
								{ageText}
							</span>
						) : null}
					</div>
				</div>

				<ChevronRight
					aria-hidden="true"
					className="h-4.5 w-4.5 shrink-0 text-ink-faint transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary"
				/>
			</Card>
		)
	}

	return (
		<Card
			padding={compact ? 'sm' : 'md'}
			hover
			{...themeProps}
			className={cn(
				'species-theme-hover flex h-full flex-col gap-4 transition-colors duration-200',
				className
			)}
			{...props}
		>
			<div className="flex items-start gap-3.5">
				<Link
					to={detailPath}
					aria-label={pet?.name || 'Улюбленець'}
					className="shrink-0 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
				>
					<div
						className={cn(
							'overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-2xs',
							compact ? 'h-12 w-12' : 'h-16 w-16'
						)}
					>
						{showPhoto ? (
							<img
								src={resolvedPhotoUrl}
								alt={pet?.name || 'Фото тварини'}
								loading="lazy"
								onError={() => setFailedPhotoUrl(resolvedPhotoUrl)}
								className="h-full w-full object-cover"
							/>
						) : (
							<span
								className={cn(
									'flex h-full w-full items-center justify-center font-bold',
									compact ? 'text-xs' : 'text-lg'
								)}
								style={{ color: speciesTheme.accent }}
							>
								{speciesTheme.iconDataUri ? (
									<img
										src={speciesTheme.iconDataUri}
										alt=""
										aria-hidden="true"
										className={compact ? 'h-6 w-6' : 'h-8 w-8'}
									/>
								) : (
									getPetInitials(pet?.name)
								)}
							</span>
						)}
					</div>
				</Link>

				<div className="min-w-0 flex-1">
					<h3 className="truncate text-base font-bold leading-snug tracking-tight text-ink">
						<Link
							to={detailPath}
							className="transition-colors hover:text-primary focus:outline-none focus-visible:underline"
						>
							{pet?.name || 'Без клички'}
						</Link>
					</h3>

					<div className="mt-1 flex flex-wrap items-center gap-1.5">
						<Badge
							variant="primary"
							size="sm"
						>
							{speciesName}
						</Badge>
						{genderLabel && !compact ? (
							<Badge
								variant="neutral"
								size="sm"
							>
								{genderLabel}
							</Badge>
						) : null}
					</div>

					{pet?.breed ? (
						<p className="mt-1.5 truncate text-xs text-ink-muted sm:text-sm">
							{pet.breed}
						</p>
					) : null}
				</div>
			</div>

			{!compact ? (
				<div className="flex flex-1 flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border-subtle pt-3 text-xs text-ink-muted tabular-nums sm:text-sm">
					{ageText ? (
						<span>
							{ageText}
							{pet?.birthDate ? ` (${formatDate(pet.birthDate)})` : ''}
						</span>
					) : pet?.birthDate ? (
						<span>{formatDate(pet.birthDate)}</span>
					) : null}

					{pet?.weight !== null && pet?.weight !== undefined ? (
						<span className="inline-flex items-center gap-1">
							<Scale
								aria-hidden="true"
								className="h-3.5 w-3.5 text-ink-faint"
							/>
							{pet.weight} кг
						</span>
					) : null}
				</div>
			) : null}

			{showActions && !compact ? (
				<div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
					<div className="flex items-center gap-1.5">
						{onEdit ? (
							<Button
								size="sm"
								variant="outline"
								leftIcon={<Pencil className="h-3.5 w-3.5" />}
								onClick={() => onEdit(pet)}
							>
								Змінити
							</Button>
						) : null}

						{onDelete ? (
							<Button
								size="sm"
								variant="ghost"
								onClick={() => onDelete(pet)}
								aria-label={`Видалити ${pet?.name || 'тварину'}`}
								className="px-2.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
							>
								<Trash2
									aria-hidden="true"
									className="h-4 w-4"
								/>
							</Button>
						) : null}
					</div>

					{onBook ? (
						<Button
							size="sm"
							variant="secondary"
							leftIcon={<CalendarPlus className="h-3.5 w-3.5" />}
							onClick={() => onBook(pet)}
							className="border-transparent bg-primary-soft font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
						>
							Записати
						</Button>
					) : (
						<Button
							type="link"
							to={detailPath}
							size="sm"
							variant="ghost"
							className="text-primary"
						>
							Профіль
						</Button>
					)}
				</div>
			) : null}
		</Card>
	)
}

export default PetCard
