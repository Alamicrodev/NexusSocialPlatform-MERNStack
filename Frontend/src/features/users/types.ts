export interface PublicProfile {
  _id: string
  username: string
  profilePicture: string
  bio: string
  createdAt: string
}

export interface MyProfileResponse {
  user: PublicProfile; 
  hasPassword: boolean; 
  followersCount: number; 
  followingCount: number; 
}

export interface ProfileResponse {
  user: PublicProfile
  isFollowing: boolean
  followersCount: number
  followingCount: number
}

//response for following/followers api call 
export interface FollowListResponse {
  users: UserSearchResult[] 
  total: number
  page: number
  limit: number
}


export interface UserSearchResult {
  _id: string
  username: string
  profilePicture: string
}

export interface UserSearchResponse {
  users: UserSearchResult[]
  total: number
  page: number
  limit: number
}









