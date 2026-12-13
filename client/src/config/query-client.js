// External libraries
import { QueryClient } from '@tanstack/react-query'

const QUERY_STALE_TIME = {
	REALTIME: 15 * 1000,
	DOMAIN: 30 * 1000,
	CATALOG: 2 * 60 * 1000,
}

const DEFAULT_GC_TIME = 5 * 60 * 1000

const createQueryClient = () =>
	new QueryClient({
		defaultOptions: {
			queries: {
				staleTime: QUERY_STALE_TIME.DOMAIN,
				gcTime: DEFAULT_GC_TIME,
				retry: 1,
				refetchOnWindowFocus: false,
			},
			mutations: {
				retry: 0,
			},
		},
	})

const queryClient = createQueryClient()

const clearQueryCache = (client = queryClient) => {
	void client.cancelQueries()
	client.clear()
}

export {
	QUERY_STALE_TIME,
	DEFAULT_GC_TIME,
	queryClient,
	createQueryClient,
	clearQueryCache,
}
