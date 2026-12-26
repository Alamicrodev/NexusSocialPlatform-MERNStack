import { FileText, Download } from 'lucide-react'
import { labelFromPublicId } from '@/lib/textParsing'
import { downloadFile } from '@/lib/downloadFile'
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import type { PostMedia } from '../types'


//used to list added documents to the post card.

export function PostDocumentList({ documents }: { documents: PostMedia[] }) {
  //documents array is passed in from parent component. 
  const [downloadingId, setDownloadingId] = useState<string[]>([]) //list of files in download

  //handling click on a document
  const handleClick = async (doc: PostMedia, i: number) => {
    setDownloadingId([...downloadingId, doc.publicId])
    await downloadFile(doc.url, doc.originalName ?? labelFromPublicId(doc.publicId, i))
    setDownloadingId(downloadingId.filter((id) => doc.publicId != id)); 
  }

  if (documents.length === 0) return null

  return (
    <div className="mx-3 mb-3 space-y-1.5">
      {documents.map((doc, i) => (
        
        // <a
        //   key={doc.publicId}
        //   href={doc.url}
        //   target="_blank"
        //   rel="noopener noreferrer"
        //   download={doc.originalName}
        //   className="flex items-center gap-2 rounded-xl border p-2 text-sm hover:bg-gray-50"
        // >
        //   <FileText className="h-4 w-4 flex-shrink-0 text-gray-500" />
        //   <span className="flex-1 truncate">{ doc.originalName?? labelFromPublicId(doc.publicId, i)}</span>
        //   <Download className="h-4 w-4 flex-shrink-0 text-gray-400" />
        // </a>
        
         //button with FileIcon, FileName and downlaod icon
         <button
          key={doc.publicId}
          onClick={() => handleClick(doc, i)}
          disabled={downloadingId.includes(doc.publicId)}
          className="flex w-full items-center gap-2 rounded-xl border p-2 text-left text-sm hover:bg-muted disabled:opacity-60 hover:cursor-pointer"
        >
          <FileText className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
          <span className="flex-1 truncate">{doc.originalName ?? labelFromPublicId(doc.publicId, i)}</span>
          {downloadingId.includes(doc.publicId) ? (
            <div className='flex'> <span className="block px-2"> downloading...  </span>
            <Loader2 className="h-4 w-4 flex-shrink-0 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Download className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
          )}
        </button>


      ))}
    </div>
  )
}