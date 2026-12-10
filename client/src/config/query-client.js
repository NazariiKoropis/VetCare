// External libraries
import { QueryClient } from '@tanstack/react-query'

const createQueryClient = () =>
	new QueryClient({
		defaultOptions: {
			queries: {
				retry: 1,
				refetchOnWindowFocus: false,
			},
			mutations: {
				retry: 0,
			},
		},
	})

const queryClient = createQueryClient()

export { queryClient, createQueryClient }
