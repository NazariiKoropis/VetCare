// External libraries
import { keepPreviousData, useQuery } from '@tanstack/react-query'

// API & hooks
import { getUsers } from '@api/users.api.js'
import { queryKeys } from '@hooks/query-keys.js'

// Constants, config & utils
import { QUERY_STALE_TIME } from '@config/query-client.js'

const USERS_STALE_TIME = QUERY_STALE_TIME.DOMAIN

const useUsers = (params = {}, options = {}) => {
	return useQuery({
		queryKey: queryKeys.users.list(params),
		queryFn: () => getUsers(params),
		staleTime: USERS_STALE_TIME,
		placeholderData: keepPreviousData,
		...options,
	})
}

export { useUsers }
