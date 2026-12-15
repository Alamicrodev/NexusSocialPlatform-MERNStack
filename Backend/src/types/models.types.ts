import { Document, Types } from "mongoose"

//Generate model types accordingly depending on the project

// Permission interface, which will be used in user type ______________________________________________________
export type Permission =
  | "comment:media"      // can post images/gifs in comments
  | "blog:write"         // write blog posts
  | "post:story"         // future
  | "go:live"            // future
  | "create:poll"        // future

// User interface ____________________________________________________________________________________________________
export interface IUser extends Document {
  username: string
  email: string
  password: string
  profilePicture: string
  bio: string
  role: "user" | "moderator" | "admin"   //for rbac system
  isVerified: boolean
  isBanned: boolean
  // followers: Types.ObjectId[]     //list of mongoose objects
  // following: Types.ObjectId[]     //list of some mongoose objects
  notifications: {                //users notif preferences
    email: boolean
    push: boolean
  }
  permissions: Permission[]          //for permission based access control system
  preferences: {
  theme: "light" | "dark" | "system"   //these are user's preferences 
  language: string }                      
  referralCount: number
  referredBy?: string
  refreshTokens: string[]            //jwts with 30d expiry. It get's cleared on logout, stored in http only cookie.  Better than access token which expired every 15 minutes.  
  emailVerificationToken?: string 
  emailVerificationExpires?: Date 
  passwordResetToken?: string        // separate
  passwordResetExpires?: Date
  stripeSubscriptionId?: string      //optional hence ?
  createdAt: Date
  updatedAt: Date
  comparePassword(candidatePassword: string): Promise<boolean>     //the compare passwords method that we will write in our model
}

// ___________________ Safe User ________________________

// Fields that must never be sent to the client, eg when sending response in getMe (getting personal profile for updating settings etc)
export const PRIVATE_USER_FIELDS = [
  "password",
  "refreshTokens",
  "emailVerificationToken",
  "emailVerificationExpires",
  "passwordResetToken",
  "passwordResetExpires",
] as const

// SafeUser: A user as the API is allowed to return it 
export type SafeUser = Omit<
  IUser,
  (typeof PRIVATE_USER_FIELDS)[number] | "comparePassword"
>


// ─── Follow Interface
export interface IFollow extends Document {
  follower: Types.ObjectId
  following: Types.ObjectId
  createdAt: Date
}

// Cloudinary Media interface _____________________________________________________________________________________________
// subdocument: so we add _id for others we did not because they extend Document :) 
export interface IMedia {
  _id?: Types.ObjectId      //optional, because 
  url: string             
  publicId: string         // cloudinary public id — needed to delete the file
  type: "image" | "video" | "audio" | "document"
  originalName: string
}

// Post interface ______________________________________________________________________________________________________
export interface IPost extends Document {
  author: Types.ObjectId     //some mongoose object
  text: string
  media: IMedia[]            //list of media
  tags: string[]
  taggedUsers: Types.ObjectId[]     //list of taggedUsers
  location: {
    name: string
    lat: number
    lng: number
  } | undefined
//   comments: Types.ObjectId[]   //list of mongoose objects   //essentially redundant, coz we can get comments from the comment model having certain post id.
  likes: Types.ObjectId[]    
  likesCount: number      
  commentsCount: number   
  createdAt: Date
  updatedAt: Date
}

// Comment interface __________________________________________________________________________________________________
export interface IComment extends Document {
  author: Types.ObjectId    //parent author
  post: Types.ObjectId      //parent post
  text: string
  media: IMedia          // only available if user has permission
  taggedUsers: Types.ObjectId[]       //tagged users
  likes: Types.ObjectId[]
  likesCount: number
  parent: Types.ObjectId | undefined   // if set, this is a reply to another comment
  replyToUser?: Types.ObjectId       // the userId of the user whose comment is replied to
//   replies: Types.ObjectId[]      //essentially redundant bcoz we can get replies by checking all comments having parent id.
  createdAt: Date
  updatedAt: Date
  isEdited: boolean                 //marks whether the comment is edited 
}

// Notification interface ___________________________________________________________________________________________
export type NotificationType = 
  | "comment"        // someone commented on your post
  | "follow"         // someone followed you
  | "tag:post"       // someone tagged you in a post
  | "tag:comment"    // someone tagged you in a comment
  | "like:post"      // someone liked your post
  | "like:comment"   // someone liked your comment
  | "reply"          // someone replied to your comment
  | "delete:comment" // admin deleted your comment 
  | "delete:post"    // admin deleted your post 
  | "archive:blog"   // admin archived your blog 
  | "delete:blog"    // admin deleted your blog 
  | "report:reviewed"   //something you reported was reviewed
  | "role:updated"          //case where new role is given or taken away
  | "permissions:updated"   //case where new permissions are granted or taken away



export interface INotification extends Document {
  recipient: Types.ObjectId
  sender?: Types.ObjectId              //optional incase of admin action, we don't want to send user id 
  type: NotificationType
  post?: Types.ObjectId     // not all notifications relate to a post, so optional 
  comment?: Types.ObjectId  
  blog?: string      // notification might relate to a blog
  report?: Types.ObjectId    // related to a report, again optional
  reason?: string            //reason for some action like delete or archive 
  read: boolean
  createdAt: Date
}

// Conversation interface with a single message interface ____________________________________________________________
// Subdocument: so we add _id for others we did not because they all extend Document which already has _id :) 
export interface IMessage {
  _id?: Types.ObjectId     
  sender: Types.ObjectId
  content: string
  media?: IMedia     
  location?: {
    name: string
    lat: number
    lng: number
  } 
  read: boolean
  createdAt: Date
}

export interface IConversation extends Document {
  participants: Types.ObjectId[]
  messages: IMessage[]
  lastMessage: Date
  createdAt: Date
  updatedAt: Date
}


// Report Interface ___________________________________________________________________________
export type ReportType = "post" | "comment" | "account" | "blog"
export type ReportStatus = "pending" | "reviewing" | "resolved" | "dismissed"

export interface IReport extends Document {
  reporter?: Types.ObjectId       // who reported
  type: ReportType               // what was reported
  post?: Types.ObjectId          // if type is post
  comment?: Types.ObjectId       // if type is comment
  account?: Types.ObjectId       // if type is account
  blog?: Types.ObjectId          // if type is a blog 
  reason: string                 // reporter's message
  status: ReportStatus           // admin updates this
  adminMsg?: string             // admin gives a status message 
  reviewedBy?: Types.ObjectId    // which admin reviewed it
  createdAt: Date
  updatedAt: Date
}


// Blog Interface _____________________________________________________________________________
export type BlogStatus = "draft" | "published" | "archived"

export interface IBlog extends Document {
  title: string
  slug: string              // URL friendly version of title
  content: string           // rich text/markdown content
  excerpt: string           // short preview
  coverImage?: IMedia
  author: Types.ObjectId
  tags: string[]
  status: BlogStatus
  archivedBy?: Types.ObjectId
  archiveReason?: string
  publishedAt?: Date
  readTime: number          // in minutes
  createdAt: Date
  updatedAt: Date
}