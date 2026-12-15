import { IMedia } from "../../types/models.types";
import { Schema } from "mongoose";

//just a subschema won't be used to create actual model but will be used inside PostSchema and CommentSchema.
//IMedia tells mongoose that this schema if turned into documents will create documents of type IMedia which was a media interface.
const MediaSchema = new Schema<IMedia>({
  url: { type: String, required: true },
  publicId: { type: String, required: true },   //this is needed to delete the media off cloudinary.
  type: {
    type: String,
    enum: ["image", "video", "audio", "document"],
    required: true,
  },
  originalName: { type: String, required: true },
})

export default MediaSchema; 


