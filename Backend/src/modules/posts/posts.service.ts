import Post from "../../models/Post.model"
import User from "../../models/User.model"
import Comment from "../../models/Comment.model"
import Follow from "../../models/Follow.model"
import Notification from "../../models/Notification.model"
import { sendNotification, SendNotificationParams } from "../../utils/sendNotification"
import { NotificationType } from "../../types/models.types"
import ApiError from "../../utils/apiError"
import { uploadToCloudinary, deleteFromCloudinary } from "../../middleware/upload.middleware"
import { CreatePostInput, UpdatePostInput } from "./posts.validation"
import { IMedia, IPost, IUser } from "../../types/models.types"
import { Types } from "mongoose"


// Typescript Types 
interface PostResult {
  post: IPost
}

interface PostWithStatsResult {
  post: IPost
  commentsCount: number
  likesCount: number
  isLiked: boolean
}

interface FeedResult {
  posts: IPost[]
  total: number
  page: number
  limit: number
}

interface MessageResult {
  message: string
}

//end of Typescript types 



// ─── Create post ──────────────────────────────────────────────────────────────
export const createPostService = async (
  userId: string,
  data: CreatePostInput,
  files?: Express.Multer.File[]
): Promise<PostResult> =>  {
  // upload media files to cloudinary
  let media: IMedia[] = []      //create a var, give it a type and assign and empty list
  if (files && files.length > 0) {
    media = await Promise.all(          //wait for all promises to be done executing          
      //note: map does not wait for any promise to resolve before execution,
      files.map(async (file) => {   //this is an async function so it returns a promise, result becomes [promise1, promise2, promise3 ...] which is resolved by promise.all()
        const { url, publicId } = await uploadToCloudinary(file, "nexus/posts")  //upload to cloudinary in nexus/posts folder, get url and publicId
        const type = file.mimetype.startsWith("image") ? "image"     //get file type 
          : file.mimetype.startsWith("video") ? "video"
          : file.mimetype.startsWith("audio") ? "audio"
          : "document"
        return { url, publicId, type, originalName: file.originalname } as IMedia         // promise resolves to this for each file. 

      })
    )
  }


  // must have text or media
  if (!data.text && media.length === 0) {
    throw new ApiError(400, "Post must have either text or media")
  }



  const post = await Post.create({       //Post is from model 
    author: userId,
    text: data.text || "",
    media,
    tags: data.tags || [],
    location: data.location,
    taggedUsers: data.taggedUsers || [],   
  })

  // create tag notifications
  if (data.taggedUsers && data.taggedUsers.length > 0) {   //make sure tagged users exist 
    const taggedUsersInDb = await User.find({    
      _id: { $in: data.taggedUsers, $ne: userId },        //find users whose id is in data.taggedUsers list  (we only do this for security/filter against incorrect ids)
        // make sure the _id(in db) != userId (of the logged in user)  //we make sure we don't notify ourselves
    })       

    const sendNotificationsParams = taggedUsersInDb.map(taggedUser =>        //for every taggedUser, we get a new object of params that we will pass as an argument to sendNotification function. 
        {  return {
          recipientId: taggedUser._id.toString(),    
          senderId: userId,
          type: "tag:post" as NotificationType,
          postId: post._id,
        }
        }
      )

    await Promise.all(sendNotificationsParams.map(sendNotificationParam => sendNotification(sendNotificationParam)))  // .map method returns a list of promises [promise1, promise2] because sendNotification is an async function. 
    //sendNotification function: creates Notification, send emit(push notif), send email(if allowed & necessary), for all tagged users asyncronously.  
  }

  return { post }
}



// ─── Get post by id ───────────────────────────────────────────────────────────
export const getPostService = async (postId: string, currentUserId?: string): Promise<PostWithStatsResult> => {
  const post = await Post.findById(postId)
    .populate("author", "username profilePicture")    //then going to user model to also get username and pfp of the postAuthor. 
    .populate('taggedUsers', 'username profilePicture')   //same for all tagged users, because we might need this when editing the user.

  if (!post) throw new ApiError(404, "Post not found")  


    // const likesCount = post.likes.length       //total count of likes 
    const isLiked = currentUserId              //checks if current logged in user has liked this post   
      ? post.likes.some(id => id.toString() === currentUserId)    //.some() is a javascript array method that checks if atlease one element in array matches the condition. //returns true
      : false

    // const commentsCount = await Comment.countDocuments({ post: postId, parent: undefined })  

    return { post, commentsCount: post.commentsCount, likesCount: post.likesCount, isLiked }

}



// ─── Update post ──────────────────────────────────────────────────────────────
export const updatePostService = async (
  postId: string,
  userId: string,
  data: UpdatePostInput
): Promise<PostResult> => {
  const post = await Post.findById(postId)               //find post 
  if (!post) throw new ApiError(404, "Post not found")    

  // only author can update
  if (post.author.toString() !== userId) {                  //verification that loggedin user is the author 
    throw new ApiError(403, "You are not authorized to update this post")
  }

  // capture the OLD Tagged list before we overwrite it — this has to happen first, we don't wanna notify these guys
  const previousTaggedUserIds = post.taggedUsers.map(id => id.toString())


  if (data.text !== undefined) post.text = data.text             //updating post text and stuff
  if (data.tags) post.tags = data.tags
  if (data.location == null)                         //might be null in case of an update where location is removed from post
    {post.location = undefined             
     post.markModified("location")}
  else if (data.location) {
     post.location = data.location
  } 
  if (data.taggedUsers) {
    post.taggedUsers = data.taggedUsers.map(    
      id => new Types.ObjectId(id)       //we convert each id(we get string) into a mongoose ObjectID because post.taggedUsers accepts Types.objectId[] array only, not a string array. 
    );
    
  //Send notification to newly tagged users 
    // "newly tagged" = present in the new list, absent from the old one
    const newlyTaggedIds = data.taggedUsers.filter(
      id => !previousTaggedUserIds.includes(id)   //only keep if previousList did not include the id.
    )
   
    if (newlyTaggedIds && newlyTaggedIds.length > 0) {
         const newlyTaggedUsersInDb = await User.find({    
           _id: { $in: newlyTaggedIds, $ne: userId },        //find users whose id is in newlyTaggedIds list (we only do this for security/filter against incorrect ids)
           // make sure the _id(in db) != userId (of the logged in user)  //we make sure we don't notify ourselves
         })       

          const sendNotificationsParams = newlyTaggedUsersInDb.map(taggedUser =>        //for every taggedUser, we get a new object of params that we will pass as an argument to sendNotification function. 
              {  return {
                recipientId: taggedUser._id.toString(),
                senderId: userId,     
                type: "tag:post" as NotificationType,
                postId: post._id,
              }
              }
            )

          await Promise.all(sendNotificationsParams.map(sendNotificationParam => sendNotification(sendNotificationParam)))  // .map method returns a list of promises [promise1, promise2] because sendNotification is an async function. 
          //sendNotification function: creates Notification, send emit(push notif), send email(if allowed & necessary), for all tagged users asyncronously.  
    }
  }

  await post.save()

  return { post }
}


// ─── Delete post ──────────────────────────────────────────────────────────────
export const deletePostService = async (
  postId: string,
  userId: string,
  userRole: string, 
  reason?: string, 
): Promise<MessageResult> => {
  const post = await Post.findById(postId)
  if (!post) throw new ApiError(404, "Post not found")

  // author, moderator or admin can delete
  const isAuthor = post.author.toString() === userId                       //true or false
  const isModOrAdmin = userRole === "moderator" || userRole === "admin"    //true or false 

  if (!isAuthor && !isModOrAdmin) {
    throw new ApiError(403, "You are not authorized to delete this post")
  }

   //notify the author incase of admin action 
  if (!isAuthor && isModOrAdmin) {
      
     const sendNotificationParams : SendNotificationParams = {
        recipientId: post.author.toString(),  
        senderId: undefined,    //because its admin 
        type: "delete:post",
        postId: post.toString(),
        reason: reason,
        emailSubject: "Nexus: Your post was removed.",    //we will only send first 200 characters of post content, if bigger we also add ... 
        emailHtml: `
           <h1>Content Review</h1>
           <p>Your post was reviewed and has been removed for violating community guidelines.</p>
           ${post.text ? `<blockquote>${post.text.slice(0, 200)}${post.text.length > 200 ? "..." : ""}</blockquote>` : "<p><em>[Media post]</em></p>"}    
           <p><strong>Reason:</strong> ${reason}</p>
           <p>If you believe this was a mistake, please contact support.</p>`
     }
     await sendNotification(sendNotificationParams) //sendNotification function: creates Notification, send emit(push notif), send email(if allowed & necessary)
    }

  // delete media from cloudinary
  await Promise.all(
    post.media.map(m => deleteFromCloudinary(m.publicId))    //we get an array of promises 
  )

  await post.deleteOne()                     //deletes the post 

  return { message: "Post deleted successfully" }
}


// ─── Like post ────────────────────────────────────────────────────────────────
export const likePostService = async (postId: string, userId: string): Promise<MessageResult> => {
  // const post = await Post.findById(postId)
  // if (!post) throw new ApiError(404, "Post not found")

  // const alreadyLiked = post.likes.some(id => id.toString() === userId)      //some is js array method, that checks if atleast one element matches the condition
  // if (alreadyLiked) throw new ApiError(400, "You have already liked this post")

  
  // post.likes.push(new Types.ObjectId(userId)) //add userId to the ids of users who liked the post
  // post.likesCount += 1; 
  // await post.save()

  const post = await Post.findOneAndUpdate(
    { _id: postId, likes: { $ne: new Types.ObjectId(userId) } },
    {
        $addToSet: { likes: new Types.ObjectId(userId) },
        $inc: { likesCount: 1 },
    },
    { new: true }
  );

  if (!post) {
      const exists = await Post.exists({ _id: postId });
      if (!exists) throw new ApiError(404, "Post not found");
      throw new ApiError(400, "You have already liked this post");
  }


  // notify post author — don't notify yourself
  //by creating a notif
  if (post.author.toString() !== userId) {    
    const sendNotificationParams : SendNotificationParams = {
      recipientId: post.author.toString(),
      senderId: userId,
      type: "like:post",
      postId: post._id.toString(),
    }
    await sendNotification(sendNotificationParams);  //sendNotification function: creates Notification, send emit(push notif), send email(if allowed & necessary)
    
  }

  return { message: "Post liked" }
}



// ─── Unlike post ──────────────────────────────────────────────────────────────
export const unlikePostService = async (postId: string, userId: string): Promise<MessageResult> => {
  //old code
  // const post = await Post.findById(postId)                 //case: liked
  // if (!post) throw new ApiError(404, "Post not found")

  // const alreadyLiked = post.likes.some(id => id.toString() === userId)    //case: not liked
  // if (!alreadyLiked) throw new ApiError(400, "You have not liked this post")   

  // post.likes = post.likes.filter(id => id.toString() !== userId)
  // await post.save()

  const post = await Post.findOneAndUpdate(
    { _id: postId, likes: new Types.ObjectId(userId) }, // must currently be liked
    {
      $pull: { likes: new Types.ObjectId(userId) },
      $inc: { likesCount: -1 },
    },
    { new: true }
  );

  if (!post) {
    const exists = await Post.exists({ _id: postId });
    if (!exists) throw new ApiError(404, "Post not found");
    throw new ApiError(400, "You have not liked this post");
  }


  return { message: "Post unliked" }
}


// helper Function — add isLiked to posts _______________________________________
const addIsLiked = (posts: IPost[], currentUserId?: string) => {
  return posts.map(post => ({
    ...post.toObject(),
    isLiked: currentUserId
      ? post.likes.some(id => id.toString() === currentUserId)
      : false,
  }))
}


// ─── Get global feed ──────────────────────────────────────────────────────────
export const getGlobalFeedService = async (page: number, limit: number, currentUserId?: string): Promise<FeedResult> => {
  const posts = await Post.find()     
    .populate("author", "username profilePicture")
    .populate('taggedUsers', 'username profilePicture')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)

  const total = await Post.countDocuments()

  return { posts: addIsLiked(posts, currentUserId), total, page, limit }
}

// ─── Get personal feed ────────────────────────────────────────────────────────
export const getPersonalFeedService = async (userId: string, page: number, limit: number): Promise<FeedResult> => {
  // get list of users this person follows
  const following = await Follow.find({ follower: userId }).select("following")  //returns only the following field and the id too 
  const followingIds = following.map(f => f.following) //for each, we only extract following into a new list of following.

  // include own posts in feed too
  followingIds.push(userId as any)  

  const posts = await Post.find({ author: { $in: followingIds } })
    .populate("author", "username profilePicture")
    .populate('taggedUsers', 'username profilePicture')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)

  const total = await Post.countDocuments({ author: { $in: followingIds } })

  return { posts: addIsLiked(posts, userId), total, page, limit }
}


// ─── Get user posts ───────────────────────────────────────────────────────────
export const getUserPostsService = async (username: string, page: number, limit: number, currentUserId: string | undefined): Promise<FeedResult> => {
  const user = await User.findOne({ username })
  if (!user) throw new ApiError(404, "User not found")

  const posts = await Post.find({ author: user._id })
    .populate("author", "username profilePicture")    //gets author data from user model and populates it 
    .populate('taggedUsers', 'username profilePicture')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)

  const total = await Post.countDocuments({ author: user._id })

  return { posts: addIsLiked(posts, currentUserId), total, page, limit }
}

// ─── Get posts by tag ─────────────────────────────────────────────────────────
export const getPostsByTagService = async (tag: string, page: number, limit: number, currentUserId: string | undefined): Promise<FeedResult> => {
  const posts = await Post.find({ tags: tag })
    .populate("author", "username profilePicture")   //gets author data from user model and populates it
    .populate('taggedUsers', 'username profilePicture')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)

  const total = await Post.countDocuments({ tags: tag })   

  return { posts: addIsLiked(posts, currentUserId), total, page, limit }
}