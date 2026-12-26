import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { MentionInput } from '@/components/shared/MentionInput'
import { Button } from '@/components/ui/button'
import { LocationPicker } from './LocationPicker'
import { useUpdatePost } from '../hooks/useUpdatePost'
import { extractHashtags } from '@/lib/textParsing'
import type { Post, PostLocation, TaggedUser } from '../types'

interface EditPostModalProps {
  post: Post
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditPostModal({ post, open, onOpenChange }: EditPostModalProps) {
//open, post are state var values from parent component
//onOpenChange basically triggers setOpen() in the parent component.


const [text, setText] = useState(post.text)
const [taggedUsers, setTaggedUsers] = useState<TaggedUser[]>(post.taggedUsers)
const [location, setLocation] = useState<PostLocation | null>(post.location ?? null)
const updatePost = useUpdatePost()   //tanStack hook with api call 


  const handleSubmit = async () => {


    updatePost.mutate(
      {
        postId: post._id,
        payload: {
          text,
          tags: extractHashtags(text),
          location: location ? location : null,
          taggedUsers: taggedUsers.map((u) => u._id), 
        },
      },
      { onSuccess: () => onOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit post</DialogTitle>
        </DialogHeader>

        <MentionInput
          value={text}
          onValueChange={setText}
          taggedUsers={taggedUsers}
          onTaggedUsersChange={setTaggedUsers}
          placeholder="Use # for tags, @ to mention someone"
        />

        { (
          <p className="text-xs text-muted-foreground">Media/Files can't be changed after posting, delete and repost instead.</p>
        )}

        <LocationPicker variant="post" location={location} onLocationChange={setLocation} />

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={updatePost.isPending || !text.trim()}>
            {updatePost.isPending ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}