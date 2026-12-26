import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'
import type { UserSearchResponse } from '../types'
import type { UserSearchResult } from '../types'
import type { ProfileResponse, FollowListResponse } from '../types'
import type { PostsFeedResponse } from '@/features/posts/types'

//____________________ getUserProfile __________________________
export async function getUserProfile(username: string) {
  const { data } = await api.get<ApiResponse<ProfileResponse>>(`/users/${username}`)
  return data.data
}

//___________________ followUser _____________________________
export async function followUser(username: string) {
  await api.post(`/users/${username}/follow`)
}

//___________________ unfollowUser ___________________________
export async function unfollowUser(username: string) {
  await api.delete(`/users/${username}/follow`)
}

//___________________ getFollowers ____________________________
export async function getFollowers(username: string, { page = 1, limit = 20 } = {}) {
  const { data } = await api.get<ApiResponse<FollowListResponse>>(`/users/${username}/followers`, {
    params: { page, limit },
  })
  return data.data
}

//___________________ getFollowing _____________________________
export async function getFollowing(username: string, { page = 1, limit = 20 } = {}) {
  const { data } = await api.get<ApiResponse<FollowListResponse>>(`/users/${username}/following`, {
    params: { page, limit },
  })
  return data.data
}

//____________________ getUserPosts _____________________________
export async function getUserPosts(username: string, { page = 1, limit = 12 } = {}) {
  const { data } = await api.get<ApiResponse<PostsFeedResponse>>(`/posts/user/${username}`, {
    params: { page, limit },
  })
  return data.data
}

//________________ getUserIdByUsername _______________________________
export async function getUserByUsername(username: string) {
  const { data } = await api.get<ApiResponse<{ user: UserSearchResult }>>(`/users/${username}`)
  return data.data.user
}


// _______________ Search Users ____________________________________ 
export async function searchUsers(query: string) {
  const { data } = await api.get<ApiResponse<UserSearchResponse>>('/users/search', {
    params: { q: query, limit: 5 },
  })
  return data.data.users
}

