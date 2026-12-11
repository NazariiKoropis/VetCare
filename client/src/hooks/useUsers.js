// External libraries
import { keepPreviousData, useQuery } from '@tanstack/react-query'

// API & hooks
import { getUsers } from '@api/users.api.js'
import { queryKeys } from '@hooks/query-keys.js'

const useUsers = (params = {}, options = {}) => {
	return useQuery({
		queryKey: queryKeys.users.list(params),
		queryFn: () => getUsers(params),
		placeholderData: keepPreviousData,
		...options,
	})
}

export { useUsers }
