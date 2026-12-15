


type FileType = "image" | "video" | "audio" | "document"

export const getMediaType = (filemimetype: string):FileType => {
    const type = filemimetype.startsWith("image") ? "image"     //get file type 
          : filemimetype.startsWith("video") ? "video"
          : filemimetype.startsWith("audio") ? "audio"
          : "document"

    return type
}