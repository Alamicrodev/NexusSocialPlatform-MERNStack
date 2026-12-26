import { useQuery } from '@tanstack/react-query'
import { useDebounce } from '@/hooks/useDebounce'
import { searchUsers } from '../api/usersApi'

//Tanstack hook to searchUsers given a string. 

export function useSearchUsers(query: string) {
  const debouncedQuery = useDebounce(query, 300)    //we pass the debounced version of query
                                                    
                                       //an api request is only sent if the user has not changed the query for 300ms. (stopped typing for 300ms)
                                       //this is done thanks to debounce              
  return useQuery({
    queryKey: ['users', 'search', debouncedQuery],
    queryFn: () => searchUsers(debouncedQuery),
    enabled: debouncedQuery.length > 0,
  })
}

