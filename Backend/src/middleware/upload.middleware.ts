import multer from "multer"
import { cloudinary } from "../config/cloudinary"
import { Request } from "express"
import ApiError from "../utils/apiError"


// store file in memory before uploading to cloudinary
const storage = multer.memoryStorage()

//fileFilter only let's allowed files through towards the passed in callBack function 
const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  //def array of allowed mimeTypes
  const allowedMimeTypes = [
    // images
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    // videos
    "video/mp4",
    "video/quicktime",
    // audio
    "audio/mpeg",
    "audio/wav",
    "audio/aac",
    "audio/x-aac",
    "audio/mp4",
    "audio/x-m4a",
    "audio/webm",
    "audio/ogg",
    "audio/opus",
    "audio/mp3",
    "audio/x-wav",
    "audio/wave",
    "audio/vnd.wave",
    "audio/3gpp",
    // documents
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ]

  if (allowedMimeTypes.includes(file.mimetype.split(";")[0].trim().toLowerCase())) {
    cb(null, true)  //callback function cb(errorcode, whether the filteration was passed)
  } else {
    // filteration failed, so we pass in the error and false in callback: cb(errorcode, whether the filteration was passed)
    cb(new ApiError(400, `File type ${file.mimetype} not allowed`) as unknown as null, false)
  }
}

//returns a middleware function that can be used to upload file/files to mulder storage/memory. 
//upload.single("profilePicture") or upload.array("media", 10) etc. 
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 200 * 1024 * 1024,  // 200MB max
  },
})


// uploads a single file to cloudinary and return url + publicId
export const uploadToCloudinary = async (
  file: Express.Multer.File,                   //intakes the file
  folder: string                               //inkes the folder in which cloudinary will store the file
): Promise<{ url: string; publicId: string }> => {     //returns a promise which resolves to a type which is similar to IMedia type(in models.types btw) but not IMedia type itself (because 'type' is missing).   
  return new Promise((resolve, reject) => {            
    const uploadStream = cloudinary.uploader.upload_stream(        //cloudinary.uploader.upload_stream(options, callback)
      { folder, resource_type: "auto" },                                                  //this callback runs when Cloudinary finishes uploading.
      (error, result) => {                                         //at this point two things may happen, success: error = null, result = {...}, failure: error = some error, result = undefined

        console.log(error)
        if (error || !result) return reject(new ApiError(500, "Cloudinary upload failed"))
          
        resolve({ url: result.secure_url, publicId: result.public_id })    //resolve gets the result of the promise, which is then used by the function inside then(). 
      }
    )
    uploadStream.end(file.buffer)    //send the entire uploaded file buffer to Cloudinary and close the upload stream
  })
}

// deletes a file from cloudinary by publicId
export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  await cloudinary.uploader.destroy(publicId)
}


