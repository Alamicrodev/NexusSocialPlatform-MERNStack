import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { AtSign, File, Image as ImageIcon } from 'lucide-react'
import { useAppSelector } from '@/app/hooks'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { MentionInput } from '@/components/shared/MentionInput'
import { useMyProfile } from '@/features/settings/hooks/useMyProfile'
import type { UserSearchResult } from '@/features/users/types'
import { getErrorMessage } from '@/lib/errors'
import { extractHashtags } from '@/lib/textParsing'
import { useCreatePost } from '../hooks/useCreatePost'
import type { PostLocation } from '../types'
import { LocationPicker } from './LocationPicker'
import { MediaPreviewItem } from './MediaPreviewItem'

export function CreatePostBar() {
  const user = useAppSelector((state) => state.auth.user)
  const { data: profile } = useMyProfile()
  const createPost = useCreatePost()
  const [text, setText] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [taggedUsers, setTaggedUsers] = useState<UserSearchResult[]>([])
  const [location, setLocation] = useState<PostLocation | null>(null)
  const [fileError, setFileError] = useState('')
  const textRef = useRef<HTMLTextAreaElement>(null)
  const mediaRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const addFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!selected.length) return
    if (files.length + selected.length > 10) {
      setFileError('You can attach up to 10 files to a post.')
      return
    }
    setFileError('')
    setFiles((previous) => [...previous, ...selected])
  }

  const insertMention = () => {
    const input = textRef.current
    if (!input) return
    const start = input.selectionStart
    const end = input.selectionEnd
    const prefix = start > 0 && !/\s/.test(text[start - 1]) ? ' @' : '@'
    const next = text.slice(0, start) + prefix + text.slice(end)
    setText(next)
    requestAnimationFrame(() => {
      input.focus()
      input.setSelectionRange(start + prefix.length, start + prefix.length)
    })
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (createPost.isPending || (!text.trim() && !files.length)) return
    createPost.mutate({
      text,
      media: files,
      tags: extractHashtags(text),
      taggedUsers: taggedUsers.map((person) => person._id),
      location: location ?? undefined,
    }, {
      onSuccess: () => {
        setText('')
        setFiles([])
        setTaggedUsers([])
        setLocation(null)
        setFileError('')
      },
    })
  }

  if (!user) return null

  return (
    <form onSubmit={submit} className="mb-5 rounded-2xl border bg-card p-4">
      <fieldset disabled={createPost.isPending} className="min-w-0">
        <div className="flex items-start gap-3">
          <Avatar className="h-10 w-10 shrink-0">
            <AvatarImage src={profile?.user.profilePicture ?? ''} alt={user.username} />
            <AvatarFallback>{user.username[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <MentionInput
              value={text}
              onValueChange={setText}
              taggedUsers={taggedUsers}
              onTaggedUsersChange={setTaggedUsers}
              inputRef={textRef}
              inputLabel="Post text"
              inputClassName="min-h-12 border-0 bg-transparent px-0 py-0 text-sm focus-visible:border-0 focus-visible:ring-0 sm:min-h-14"
              placeholder="Share an update, @mention someone, or add #topics..."
            />
          </div>
        </div>

        {files.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {files.map((file, index) => (
              <MediaPreviewItem key={file.name + index} file={file} onRemove={() => setFiles((previous) => previous.filter((_, i) => i !== index))} />
            ))}
          </div>
        )}
        {location && <div className="mt-3 flex items-center gap-2"><LocationPicker variant="post" location={location} onLocationChange={setLocation} /></div>}

        <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t pt-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-muted-foreground">
            <button type="button" onClick={() => mediaRef.current?.click()} className="inline-flex items-center gap-1.5 hover:text-foreground"><ImageIcon className="h-4 w-4" />Media</button>
            <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 hover:text-foreground"><File className="h-4 w-4" />File</button>
            <button type="button" onClick={insertMention} className="inline-flex items-center gap-1.5 hover:text-foreground"><AtSign className="h-4 w-4" />Mention</button>
            {!location && <LocationPicker variant="post" location={location} onLocationChange={setLocation} />}
            <input ref={mediaRef} type="file" accept="image/*,video/*,audio/*" multiple onChange={addFiles} hidden />
            <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip" multiple onChange={addFiles} hidden />
          </div>
          <Button type="submit" disabled={!text.trim() && files.length === 0} className="shrink-0">Publish post</Button>
        </div>
        {(fileError || createPost.isError) && (
          <p role="alert" className="mt-3 text-sm text-destructive">{fileError || getErrorMessage(createPost.error)}</p>
        )}
      </fieldset>
    </form>
  )
}
