import { useState } from 'react'
import { useAppSelector } from '@/app/hooks'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { CreatePostModal } from './CreatePostModal'
import { useMyProfile } from '@/features/settings/hooks/useMyProfile'


export function CreatePostBar() {
  const [open, setOpen] = useState(false)   //state to open/close track createPostModal
  const user = useAppSelector((s) => s.auth.user)    //auth info from redux 
  const { data: profile } = useMyProfile();   //get userProfileData (including theme preferences)


  if (!user) return null

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="mb-4 flex w-full items-center gap-3 rounded-lg border bg-card p-3 text-left text-sm text-muted-foreground hover:bg-muted/50 hover:cursor-pointer"
      >
        <Avatar className="h-8 w-8">
          <AvatarImage src={profile?.user.profilePicture ?? ""} alt={user.username} />
          <AvatarFallback>{user.username[0]?.toUpperCase()}</AvatarFallback>
        </Avatar>
        What's on your mind?
      </button>

      <CreatePostModal open={open} onOpenChange={setOpen} />
    </>
  )
}