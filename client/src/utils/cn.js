import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

const cn = (...mergeners) => {
	return twMerge(clsx(mergeners))
}

export { cn }
