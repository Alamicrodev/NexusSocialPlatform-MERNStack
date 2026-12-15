import { useState } from 'react'
import { MapPin, X } from 'lucide-react'
import { LocationMapPicker } from './LocationMapPicker'
import type { PostLocation } from '../types'

//used to pick location in CreatePostModal


interface LocationPickerProps {
  variant: "post" | "message"
  location: PostLocation | null
  onLocationChange: (location: PostLocation | null) => void
}

export function LocationPicker({ variant, location, onLocationChange }: LocationPickerProps) {
  //location is a state var value passed in from the parent.
  //onLocationChange basically triggers setLocation() in parent component. 

  const [mapOpen, setMapOpen] = useState(false)

  //show if there is no location already
  if (!location) {
    return (
      <>
        <button
          type="button"
          onClick={() => setMapOpen(true)}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground hover:cursor-pointer"
        >
          <MapPin className="h-4 w-4" />   {/* icon */}
           {variant == "post"? "Add location" : ""} 
        </button>
        <LocationMapPicker open={mapOpen} onOpenChange={setMapOpen} onLocationConfirm={onLocationChange} initial={location} />
      </>
    )
  }

  //show if there is a location already 
  return (
    <>
      <button
        type="button"
        onClick={() => setMapOpen(true)}
        className="flex w-full items-center gap-2 rounded-md border p-2 text-left hover:bg-muted"
      >
        <MapPin className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
        <span className="flex-1 truncate text-sm">location attached</span>
      </button>

      {/* another button to clear previous location */}
      <button           
        type="button"
        onClick={(e) => {
          {/* Stop propagation is necessary, otherwise onClick(or similar) event of all the parents(if any) will also be triggered. */}
          e.stopPropagation()   
          onLocationChange(null)
        }}
        className="ml-1 inline-flex"
      >
        <X className="h-4 w-4 text-muted-foreground" />
      </button>
      <LocationMapPicker open={mapOpen} onOpenChange={setMapOpen} onLocationConfirm={onLocationChange} initial={location} />
    </>
  )
}