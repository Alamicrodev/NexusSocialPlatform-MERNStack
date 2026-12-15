import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Image as ImageIcon, File } from 'lucide-react'

import { useCreatePost } from '../hooks/useCreatePost'
import { extractHashtags } from '@/lib/textParsing'
import { MentionInput } from '@/components/shared/MentionInput'
import { MediaPreviewItem } from './MediaPreviewItem'
import { LocationPicker } from './LocationPicker'
import type { UserSearchResult } from '@/features/users/types'
import type { PostLocation } from '../types'
import { getErrorMessage } from '@/lib/errors'

interface CreatePostModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreatePostModal({ open, onOpenChange }: CreatePostModalProps) {
  //open is a state var value passed in from the parent(CreatePostBar). 
  //onOpenChange basically triggers setOpen() in the parent component. 

  const [text, setText] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [taggedUsers, setTaggedUsers] = useState<UserSearchResult[]>([])
  const [location, setLocation] = useState<PostLocation | null>(null)
  const createPost = useCreatePost()   //tanstackQuery hook to make api call. 


  //on file selection 
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles((prev) => [...prev, ...Array.from(e.target.files!)])
    }
  }

  //on file removal 
  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))   
  }


  const resetForm = () => {
    setText('')
    setFiles([])
    setTaggedUsers([])
    setLocation(null)
  }

  
  const handleSubmit = () => {
    if (!text.trim() && files.length === 0) return

    createPost.mutate(
      {
        text,
        media: files,
        tags: extractHashtags(text),
        taggedUsers: taggedUsers.map((u) => u._id),
        location: location ? location : undefined,
      },
      { onSuccess: () => { resetForm(); onOpenChange(false) } }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-md">
        <DialogHeader>
          <DialogTitle>Create post</DialogTitle>
        </DialogHeader>

         {/* Input box */}
        <MentionInput
          value={text}
          onValueChange={setText}
          taggedUsers={taggedUsers}
          onTaggedUsersChange={setTaggedUsers}
          placeholder="What's on your mind? Use # for tags, @ to mention someone"
        />

        {/* Files Preview */}
        {files.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {files.map((file, i) => (
              <MediaPreviewItem key={i} file={file} onRemove={() => removeFile(i)} />
            ))}
          </div>
        )}

        {/* Location Picker */}
        <LocationPicker variant="post" location={location} onLocationChange={setLocation} />



        <div className="flex items-center justify-between border-t pt-3">
          <div className='flex gap-3'>   
          <label className="flex cursor-pointer items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ImageIcon className="h-5 w-5" />
            Add media
            <input
                type="file"
                accept="image/*,video/*,audio/*"
                multiple
                onChange={handleFileSelect}
                className="hidden"
            />
          </label>

            <label className="flex cursor-pointer items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <File className="h-5 w-5" />
            Add file
            <input
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip"
                multiple
                onChange={handleFileSelect}
                className="hidden"
            />
          </label>

          </div>

          <Button
            onClick={handleSubmit}
            disabled={createPost.isPending || (!text.trim() && files.length === 0)}
            className="hover:cursor-pointer"
          >
            {createPost.isPending ? 'Posting...' : 'Post'} 
          </Button>
        </div>

        {createPost.isError && <p className="text-sm text-destructive"> {createPost.error? getErrorMessage(createPost.error) : "Something went wrong. Try again." } </p>}
      </DialogContent>
    </Dialog>
  )
}