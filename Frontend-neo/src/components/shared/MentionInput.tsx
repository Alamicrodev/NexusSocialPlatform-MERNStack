import { useState, useRef, type RefObject } from 'react'
import { X } from 'lucide-react'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useSearchUsers } from '@/features/users/hooks/useSearchUsers'
import { cn } from '@/lib/utils'
import type { TaggedUser } from '../../features/posts/types'

//an specially designed input textbox that shows a little list that pops up when you start @mentioning people 
//used while creating, updating posts and comments.

interface MentionInputProps {
  value: string                              //value is the current value of text
  onValueChange: (value: string) => void          //setValue is the function that updates the value,  
  taggedUsers: TaggedUser[]            //list of taggedUsers 
  onTaggedUsersChange: (users: TaggedUser[]) => void    //updates the tagged users. 
  placeholder?: string
  dropdownPosition?: 'top' | 'bottom' // 'bottom' = opens below input (default), 'top' = opens above, drop down of @tag
  inputRef?: RefObject<HTMLTextAreaElement | null>
  inputClassName?: string
  inputLabel?: string
}


export function MentionInput({ value, onValueChange, taggedUsers, onTaggedUsersChange, placeholder, dropdownPosition = 'bottom', inputRef, inputClassName, inputLabel }: MentionInputProps) {
  //value and taggedUsers are passed in state var values from the parent
  //onValueChange > basically triggers setValue to update state var in parent component.
  //onTaggedUsersChange > basically triggers setTaggedUsers to update taggedUsers state var in parent component. 
 
  const [mentionQuery, setMentionQuery] = useState<string | null>(null)   //Tracks what's currently being typed after an @
  const textareaRef = useRef<HTMLTextAreaElement>(null)                  //holds ref to the actual textarea upon which this component is built.                
  const { data: suggestions } = useSearchUsers(mentionQuery ?? '')  //tanstack Hook for api call, using mentionQuery as input, usesDebounce

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {  //handle change to textArea
    const newValue = e.target.value      //update text area value.   
    onValueChange(newValue)              // a fuction passed into the component, that changes the text in textArea, by updating value.  

    const cursorPos = e.target.selectionStart   
    const textBeforeCursor = newValue.slice(0, cursorPos)
    const match = textBeforeCursor.match(/@(\w*)$/) // "@" plus word chars right before the cursor, nothing else (user in the middle of typing a mention)

    setMentionQuery(match ? match[1] : null)  //returning the first match, since match is array like → ["@moh", "moh", index: 4, input: "hey @moh", groups: undefined]
  }

  const selectMention = (user: TaggedUser) => {       //fires, when a user clicks a suggestion 
    if (!textareaRef.current) return                        //if theres no textarea ref return 
    const cursorPos = textareaRef.current.selectionStart
    const textBeforeCursor = value.slice(0, cursorPos)       
    const textAfterCursor = value.slice(cursorPos)

    const newTextBefore = textBeforeCursor.replace(/@\w*$/, `@${user.username} `)   //replace @tex.. with @username
    onValueChange(newTextBefore + textAfterCursor)                  //a fuction passed into the component, that changes the text in textArea, by updating value. 

    if (!taggedUsers.some((u) => u._id === user._id)) {     //if user already in taggedUsers list > ignore 
      onTaggedUsersChange([...taggedUsers, user])           //if not > update the list
    }
    setMentionQuery(null)                                
  }

  const removeTag = (userId: string) => {
    onTaggedUsersChange(taggedUsers.filter((u) => u._id !== userId))   
  }

  return (
    <div className="relative">
      <Textarea
        ref={(node) => { textareaRef.current = node; if (inputRef) inputRef.current = node }}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        aria-label={inputLabel}
        className={cn('min-h-24', inputClassName)}
      />

      {/* Mention Suggestions */}
      {mentionQuery !== null && suggestions && suggestions.length > 0 && (
        <div className={cn(`absolute z-10 max-w-xs rounded-xl border bg-popover text-popover-foreground shadow-md`, dropdownPosition === 'top' ? 'bottom-full mb-1' : 'top-full mt-1')}>
          {suggestions.map((user) => (
            <button
              key={user._id}
              type="button"
              onClick={() => selectMention(user)}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted"
            >
              <Avatar className="h-6 w-6">
                <AvatarImage src={user.profilePicture} alt={user.username} />
                <AvatarFallback>{user.username[0]?.toUpperCase()}</AvatarFallback>
              </Avatar>
              {user.username}
            </button>
          ))}
        </div>
      )}

      {/* Tagged users list  */}
      {taggedUsers.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {taggedUsers.map((user) => (
            <span
              key={user._id}
              className="flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-xs text-foreground"
            >
              @{user.username}
              <button type="button" onClick={() => removeTag(user._id)}>
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
