import { Link } from 'react-router-dom'
import { splitTextForDisplay } from '@/lib/textParsing'

//formats post text to display tags and mentions as links.
//used in PostCard.tsx

export function PostText({ text }: { text: string }) {
  const parts = splitTextForDisplay(text)

  return (
    <p className="whitespace-pre-wrap px-3 pb-3 text-sm">
      {parts.map((part, i) => {
        if (part.startsWith('#')) {
          return (
            <Link key={i} to={`/explore?tag=${part.slice(1)}`} className="text-blue-600 dark:text-blue-400 hover:underline">
              {part}
            </Link>
          )
        }
        if (part.startsWith('@')) {
          return (
            <Link key={i} to={`/u/${part.slice(1)}`} className="font-medium text-blue-600 dark:text-blue-400 hover:underline">
              {part}
            </Link>
          )
        }
        return <span key={i}>{part}</span>
      })}
    </p>
  )
}