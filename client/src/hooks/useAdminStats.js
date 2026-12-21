// External libraries
import { useQuery } from '@tanstack/react-query'

// API & hooks
import { getAdminStats } from '@api/admin.api.js'
import { queryKeys } from '@hooks/query-keys.js'

// Constants, config & utils
import { QUERY_STALE_TIME } from '@config/query-client.js'

const useAdminStats = (options = {}) => {
	return useQuery({
		queryKey: queryKeys.admin.stats(),
		queryFn: getAdminStats,
		staleTime: QUERY_STALE_TIME.REALTIME,
		...options,
	})
}

export { useAdminStats }
