const SERVICE_DEFAULT_SORT_BY = 'title'
const SERVICE_DEFAULT_SORT_ORDER = 'asc'
const SERVICE_DEFAULT_SORT_KEY = `${SERVICE_DEFAULT_SORT_BY}:${SERVICE_DEFAULT_SORT_ORDER}`

const SERVICE_SORT_OPTIONS = [
	{ value: 'title:asc', label: 'За назвою (А → Я)' },
	{ value: 'title:desc', label: 'За назвою (Я → А)' },
	{ value: 'price:asc', label: 'Спочатку дешевші' },
	{ value: 'price:desc', label: 'Спочатку дорожчі' },
	{ value: 'durationMinutes:asc', label: 'Спочатку коротші' },
	{ value: 'durationMinutes:desc', label: 'Спочатку довші' },
	{ value: 'category:asc', label: 'За категорією (А → Я)' },
	{ value: 'category:desc', label: 'За категорією (Я → А)' },
]

const SERVICE_VALID_SORT_VALUES = new Set(
	SERVICE_SORT_OPTIONS.map((option) => option.value)
)

const SERVICE_PAGE_LIMIT_OPTIONS = [6, 12, 24]
const SERVICE_DEFAULT_PAGE_LIMIT = 6

const SERVICE_CATALOG_PAGE_LIMIT = 12
const SERVICE_CATALOG_PAGE_LIMIT_OPTIONS = [8, 12, 24, 48]
const SERVICE_CATALOG_VALID_PAGE_LIMITS = new Set(
	SERVICE_CATALOG_PAGE_LIMIT_OPTIONS
)

const SERVICE_SKELETON_KEYS = Array.from(
	{ length: SERVICE_DEFAULT_PAGE_LIMIT },
	(_, index) => `srv-${index + 1}`
)

export {
	SERVICE_DEFAULT_SORT_BY,
	SERVICE_DEFAULT_SORT_ORDER,
	SERVICE_DEFAULT_SORT_KEY,
	SERVICE_SORT_OPTIONS,
	SERVICE_VALID_SORT_VALUES,
	SERVICE_PAGE_LIMIT_OPTIONS,
	SERVICE_DEFAULT_PAGE_LIMIT,
	SERVICE_CATALOG_PAGE_LIMIT,
	SERVICE_CATALOG_PAGE_LIMIT_OPTIONS,
	SERVICE_CATALOG_VALID_PAGE_LIMITS,
	SERVICE_SKELETON_KEYS,
}