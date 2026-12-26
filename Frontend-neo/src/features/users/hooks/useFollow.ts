import { useMutation, useQueryClient } from '@tanstack/react-query'
import { followUser, unfollowUser } from '../api/usersApi'
import type { ProfileResponse } from '../types'

//Tanstack(useMutation) Hook to follow/unfollow a user: intakes username. 


export function useToggleFollow(username: string, isCurrentlyFollowing: boolean) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => (isCurrentlyFollowing ? unfollowUser(username) : followUser(username)),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['users', 'profile', username] })
      const previous = queryClient.getQueryData<ProfileResponse>(['users', 'profile', username])
      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['users', 'profile', username], context.previous)
      }
    },
    onSettled: () => {
      // prefix match: refreshes the target's profile AND your own (basially all prefiles cached are invalidated)
      queryClient.invalidateQueries({ queryKey: ['users', 'profile'] })
      // invalidates your personal feed coz you follow/unfollow someone new.
      queryClient.invalidateQueries({ queryKey: ['posts', 'feed', 'personal'] })

      // invalidating any follower/following list pages for all usernames:
      queryClient.invalidateQueries({ queryKey: ['users', 'followers'] })
      queryClient.invalidateQueries({ queryKey: ['users', 'following'] })
     
    },
  })
}


