export type MediaType = 'image' | 'video' | 'audio' | 'document'

export interface PostMedia {
  url: string
  publicId: string
  type: MediaType
  originalName?: string // optional since older posts uploaded before this fix won't have it
}

export interface PostAuthor {
  _id: string
  username: string
  profilePicture: string
}

export interface TaggedUser {
  _id: string
  username: string
  profilePicture: string
}

export interface PostLocation {
  lat: number
  lng: number
}

export interface Post {
  _id: string
  author: PostAuthor
  text: string
  media: PostMedia[]
  tags: string[]
  location?: PostLocation
  likes: string[] // raw liker IDs — kept for a future "who liked this" list
  likesCount: number
  commentsCount: number
  isLiked: boolean // server-computed relative to the requesting user
  taggedUsers: TaggedUser[]
  createdAt: string
  updatedAt: string
}

export interface PostsFeedResponse {
  posts: Post[]
  total: number
  page: number       //response we recieve from api
  limit: number
}

export interface CreatePostPayload {
  text: string
  tags?: string[]
  location?: PostLocation           //stuff we need to send to create post 
  taggedUsers?: string[]
  media?: File[]
}

export interface UpdatePostPayload {
    text?: string
    tags?: string[]
    location?: PostLocation | null          //stuff we need to send to update post
    taggedUsers?: string[]
    media?: File[]
}
