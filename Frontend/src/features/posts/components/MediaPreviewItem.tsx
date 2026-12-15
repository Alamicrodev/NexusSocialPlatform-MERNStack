import { X, Music, FileText } from 'lucide-react'

//Shows the media preview for a file, 
//Used inside the createPostModal. 


function getFileKind(file: File): 'image' | 'video' | 'audio' | 'document' {
  if (file.type.startsWith('image/')) return 'image'
  if (file.type.startsWith('video/')) return 'video'
  if (file.type.startsWith('audio/')) return 'audio'
  return 'document'
}



export function MediaPreviewItem({ file, onRemove }: { file: File; onRemove: () => void }) {

  const kind = getFileKind(file)
  const objectUrl = URL.createObjectURL(file)  //URL.createObjectURL is built in browser ability to create url for any local object 

  return (
    <div className="relative h-20 w-full overflow-hidden rounded-md border bg-muted">
      {kind === 'image' && <img src={objectUrl} alt="" className="h-full w-full object-cover" />}

      {kind === 'video' && (
        <video src={objectUrl} className="h-full w-full object-cover" muted preload="metadata" />
      )}

      {kind === 'audio' && (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-muted-foreground">
          <Music className="h-6 w-6" />
          <span className="max-w-full truncate px-1 text-[10px]">{file.name}</span>
        </div>
      )}

      {kind === 'document' && (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-muted-foreground">
          <FileText className="h-6 w-6" />
          <span className="max-w-full truncate px-1 text-[10px]">{file.name}</span>
        </div>
      )}

      <button
        onClick={onRemove}
        className="absolute -right-1 -top-1 rounded-full bg-foreground p-0.5 text-background"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  )
}