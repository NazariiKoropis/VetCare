// External libraries
import { useSearchParams } from 'react-router-dom'
import { ClipboardList, Layers, PawPrint, Tags } from 'lucide-react'

// Constants, config & utils
import { cn } from '@utils/cn.js'

// Components
import CategoriesTab from '@pages/admin/catalog/sections/CategoriesTab.jsx'
import ServicesTab from '@pages/admin/catalog/sections/ServicesTab.jsx'
import SpeciesTab from '@pages/admin/catalog/sections/SpeciesTab.jsx'
import TagsTab from '@pages/admin/catalog/sections/TagsTab.jsx'

const TABS = [
	{ id: 'services', label: 'Послуги', icon: ClipboardList },
	{ id: 'categories', label: 'Категорії послуг', icon: Layers },
	{ id: 'tags', label: 'Теги', icon: Tags },
	{ id: 'species', label: 'Види тварин', icon: PawPrint },
]

const VALID_TABS = new Set(TABS.map((t) => t.id))

function AdminCatalogPage() {
	const [searchParams, setSearchParams] = useSearchParams()
	const rawTab = searchParams.get('tab') || 'services'
	const activeTab = VALID_TABS.has(rawTab) ? rawTab : 'services'

	const handleTabChange = (tabId) => {
		setSearchParams({ tab: tabId })
	}

	return (
		<div className="mx-auto max-w-6xl space-y-6">
			<div className="space-y-1.5">
				<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
					Каталог і довідники
				</h1>
				<p className="text-sm text-ink-muted">
					Керування послугами, категоріями, тегами спеціалізацій та видами тварин.
				</p>
			</div>

			{/* Tabs */}
			<div
				role="tablist"
				aria-label="Розділи каталогу"
				className="flex flex-wrap items-center gap-2 border-b border-border-subtle pb-3"
			>
				{TABS.map((tab) => {
					const Icon = tab.icon
					const isActive = activeTab === tab.id
					return (
						<button
							key={tab.id}
							type="button"
							role="tab"
							aria-selected={isActive}
							onClick={() => handleTabChange(tab.id)}
							className={cn(
								'inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition',
								isActive
									? 'border-primary bg-primary text-primary-foreground shadow-xs'
									: 'border-border-subtle bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
							)}
						>
							<Icon aria-hidden="true" className="h-4 w-4" />
							{tab.label}
						</button>
					)
				})}
			</div>

			<div>
				{activeTab === 'services' ? <ServicesTab /> : null}
				{activeTab === 'categories' ? <CategoriesTab /> : null}
				{activeTab === 'tags' ? <TagsTab /> : null}
				{activeTab === 'species' ? <SpeciesTab /> : null}
			</div>
		</div>
	)
}

export default AdminCatalogPage