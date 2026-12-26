import { useQuery } from '@tanstack/react-query'
import { getUserProfile } from '../api/usersApi'


//Tanstack hook to get the user Profile. 

export function useProfile(username: string) {
  return useQuery({
    queryKey: ['users', 'profile', username],
    queryFn: () => getUserProfile(username),
    enabled: !!username,   //only allowed to run when username is not a falsee value
  })
}



