import Blog from "../../models/Blog.model"
import User from "../../models/User.model"
import ApiError from "../../utils/apiError"
import { uploadToCloudinary, deleteFromCloudinary } from "../../middleware/upload.middleware"
import { getMediaType } from "../../utils/getMediaType"
import { CreateBlogInput, UpdateBlogInput } from "./blogs.validation"
import { IBlog, IMedia } from "../../types/models.types"
import { SendNotificationParams, sendNotification } from "../../utils/sendNotification"
import { sanitizeBlogContent } from "../../utils/sanitizeBlogContent"

// Typescript Interfaces 
interface BlogResult {
  blog: IBlog
}

interface BlogsResult {
  blogs: IBlog[]
  total: number
  page: number
  limit: number
}

interface MessageResult {
  message: string
}
// End of typescript interfaces

// ____ Creates slug (out of title string) _____________________________________
const slugify = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")

// ─── Create blog ──────────────────────────────────────────────────────────────
export const createBlogService = async (
  userId: string,
  data: CreateBlogInput,
  file?: Express.Multer.File
): Promise<BlogResult> => {


  // fallback: titles with no latin letters or digits (e.g. Urdu) would slugify to ""
  const slug = slugify(data.title) || `post-${Date.now().toString(36)}`

  // check slug uniqueness (we have to do this to prevent duplicate urls)
  const existingSlug = await Blog.findOne({slug})

  if (existingSlug) throw new ApiError(409, "A blog with this title already exists")

  let coverImage : IMedia | undefined = undefined
  if (file) {
    const { url, publicId } = await uploadToCloudinary(file, "nexus/blogs")
    coverImage = { url, publicId, type: getMediaType(file.mimetype), originalName: file.originalname }      //create the MediaSchema Object type
  }
  if (file && !file.mimetype.startsWith("image/")) throw new ApiError(400, "Cover image must be an image")   //making sure that the cover is an image and not just any file

  //sanitize blog html to prevent xss 
  const content = sanitizeBlogContent(data.content);

  const blog = await Blog.create({
    title: data.title,
    slug,
    content: content,
    excerpt: data.excerpt,             
    tags: data.tags || [],
    status: data.status || "draft",    //if we don't get any status we give draft
    coverImage,
    author: userId,
  })

  return { blog }    //returns teh created blog 
}

// _______ Upload blog media _____________________________________________ 
export const uploadBlogMediaService = async (
  file: Express.Multer.File
): Promise<{ url: string; type: IMedia["type"] }> => {
  const { url } = await uploadToCloudinary(file, "nexus/blogs/content")
  const type = getMediaType(file.mimetype)

  // documents don't make sense in blog content
  if (type === "document") {
    throw new ApiError(400, "Documents cannot be embedded in blog content")
  }

  return { url, type }
}


// ─── Get all published blogs (public) ─────────────────────────────────────────
export const getBlogsService = async (
  page: number,
  limit: number,
  tag?: string,              //filter by tags, author or search even.
  author?: string, 
  search?: string, 
): Promise<BlogsResult> => {
  const filter: Record<string, any> = { status: "published" }    //Record<string, any> is a typeScript built in utility type(with Generics), whose keys are of time string and whose values are of type any. 
  if (tag) filter.tags = tag  //mainly a single tag 

   // filter by author username
  if (author) {
    const authorUser = await User.findOne({ username: author }).select("_id")
    if (!authorUser) throw new ApiError(404, "Author not found")
    filter.author = authorUser._id     //add author id to the filter.author 
   }

  // search in title or excerpt
  if (search) {      
    filter.$or = [              //$or anyone of these can match 
      { title: { $regex: search, $options: "i" } },     //look for search in title or excerpt, case insensitive
      { excerpt: { $regex: search, $options: "i" } },
    ]
  }

  const [blogs, total] = await Promise.all([      //get a list of blogs, and count.
    Blog.find(filter)                                      
      .populate("author", "username profilePicture")
      .select("-content")  // don't load full content in list
      .sort({ publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Blog.countDocuments(filter),
  ])

  return { blogs, total, page, limit }   
}

// ─── Get blog post by slug (public) ────────────────────────────────────────────────
export const getBlogBySlugService = async (
  slug: string
): Promise<BlogResult> => {
  const blog = await Blog.findOne({ slug, status: "published" })
    .populate("author", "username profilePicture bio")

  if (!blog) throw new ApiError(404, "Blog not found")  //if blog not found 

  return { blog }
}

// ─── Get author's blogs (author sees all including drafts) ────────────────────
// for the authors own page.
export const getAuthorBlogsService = async (
  userId: string,
  page: number,
  limit: number,
  status?: "draft" | "published" | "archived"
): Promise<BlogsResult> => {

  const filter = {author: userId, ...(status && {status})}  //if status filter is passed in, spread {status: "published etc."}  into the filter object.

  const [blogs, total] = await Promise.all([
    Blog.find(filter)
      .select("-content")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit).populate("author", "username profilePicture"),
    Blog.countDocuments(filter),
  ])

  return { blogs, total, page, limit }
}

// ─── Update blog ──────────────────────────────────────────────────────────────
export const updateBlogService = async (
  blogId: string,
  userId: string,
  data: UpdateBlogInput,
  file?: Express.Multer.File
): Promise<BlogResult> => {
  const blog = await Blog.findById(blogId)
  if (!blog) throw new ApiError(404, "Blog not found")

  if (blog.author.toString() !== userId) {
    throw new ApiError(403, "You are not authorized to update this blog")
  }

  // preventing a user from manually republishing the post, desguised as editing. 
  // because it may have been archived by the admin/mod 
  if (data.status && blog.status === "archived") {
  throw new ApiError(400, "Use the restore action to republish an archived post")
  }

  if (file) {
    // delete old cover image
    if (blog.coverImage) {
      await deleteFromCloudinary(blog.coverImage.publicId)
    }
    const { url, publicId } = await uploadToCloudinary(file, "nexus/blogs")
    blog.coverImage = { url, publicId, type: getMediaType(file.mimetype), originalName: file.originalname } //we get the media type and create a MediaSchema object
  }
  if (file && !file.mimetype.startsWith("image/")) throw new ApiError(400, "Cover image must be an image")  //make sure that the cover image is a picture 

  let content = ""; 
  if (data.content != undefined) {
     content = sanitizeBlogContent(data.content); 
  }

  if (data.title !== undefined) blog.title = data.title
  if (data.content !== undefined) blog.content = content      //only update if props exist 
  if (data.excerpt !== undefined) blog.excerpt = data.excerpt
  if (data.tags !== undefined) blog.tags = data.tags
  
                     
  await blog.save()

  return { blog }
}


// GET /blogs/my-blogs/:blogId, same guards as the other author routes
export const getBlogForEditService = async (userId: string, role: string, blogId: string) => {
  const blog = await Blog.findById(blogId).populate("author", "username profilePicture")
  if (!blog) throw new ApiError(404, "Blog not found")

  const isOwner = (blog.author as any)._id.toString() === userId
  const isStaff = ["admin", "moderator"].includes(role); 

  if (!isOwner && !isStaff) throw new ApiError(403, "Not authorized")  //only the author can edit their blog, admin/mod are not allowed to edit it 

  return { blog }
}

// ____ Archive blog ____________________________________________________________
export const archiveBlogService = async (     //Primarily for admins or mods to be able to archive any blog post.
  blogId: string,
  userId: string,
  userRole: string,
  reason?: string,        //optional reason
): Promise<BlogResult> => {
  const blog = await Blog.findById(blogId)
  if (!blog) throw new ApiError(404, "Blog not found")

    //check if the user is author or mod/admin
  const isAuthor = blog.author.toString() === userId
  const isModOrAdmin = userRole === "moderator" || userRole === "admin"

  if (!isAuthor && !isModOrAdmin) {
    throw new ApiError(403, "You are not authorized to archive this blog")  
  }

  if (blog.status === "archived") {
    throw new ApiError(400, "Blog is already archived")
  }

  blog.status = "archived"
  blog.archivedBy = userId as any
  blog.archiveReason = reason
  await blog.save()

  // notify author if mod/admin archived their blog
  if (!isAuthor && isModOrAdmin) {
    await sendNotification({
      recipientId: blog.author.toString(),
      type: "archive:blog",
      blogSlug: blog.slug.toString(),
      reason: reason, 
      emailSubject: "Nexus: Your blog post was archived",
      emailHtml: `
        <h1>Content Review</h1>
        <p>Your blog post "${blog.title}" has been archived. Please makes necessary changes, and republish.</p>
        <p>Reason: ${reason} </p>
      `,
    })
  }

  return { blog }
}

// ____ Republish blog (afterArchive) ____________________________________________________________
export const republishBlogService = async (userId: string, role: string, blogId: string) => {
  const blog = await Blog.findById(blogId)
  if (!blog) throw new ApiError(404, "Blog not found")
  if (blog.status !== "archived") throw new ApiError(400, "Only archived blogs can be restored")

  const isStaff = role === "admin" || role === "moderator"
  const isOwner = blog.author.toString() === userId
  const archivedByStaff =
    !!blog.archivedBy && blog.archivedBy.toString() !== blog.author.toString()   //archiver != author => archived by staff   // double !! converts to boolean

  if (!isStaff) {
    if (!isOwner) throw new ApiError(403, "Not authorized")
    if (archivedByStaff) {
      throw new ApiError(403, "This post was archived by a moderator and can only be restored by staff")
    }
  }

  blog.status = "published"
  blog.archivedBy = undefined
  blog.archiveReason = undefined
  await blog.save()

  return { message: "Blog restored" }
}


// ─── Delete blog ──────────────────────────────────────────────────────────────
export const deleteBlogService = async (
  blogId: string,
  userId: string,
  userRole: string, 
  reason?: string,
): Promise<MessageResult> => {
  const blog = await Blog.findById(blogId)
  if (!blog) throw new ApiError(404, "Blog not found")

  const isAuthor = blog.author.toString() === userId
  const isAdmin = userRole === "admin"; 

  if (!isAuthor && !isAdmin) {      //if the user is not the author or admin, they should not be allowed to delete.
    throw new ApiError(403, "You are not authorized to delete this blog")  
  }

  //notify the author incase of admin action 
    if (!isAuthor && isAdmin) {
       const sendNotificationParams : SendNotificationParams = {
          recipientId: blog.author.toString(),  
          senderId: undefined,
          type: "delete:blog",
          blogSlug: blog.slug.toString(),
          reason: reason,
          emailSubject: "Nexus: Your blog post was removed.",
          emailHtml: `<h1>Content Review</h1>
          <p>Your blog post "${blog.title}" was reviewed and has been removed for violating guidelines. </p>
          <p>Reason: ${reason} </p>`
         }
        await sendNotification(sendNotificationParams) //sendNotification function: creates Notification, send emit(push notif), send email(if allowed & necessary)
       }
       
  if (blog.coverImage) {
    await deleteFromCloudinary(blog.coverImage.publicId)
  }

  await blog.deleteOne()

  return { message: "Blog deleted successfully" }
}