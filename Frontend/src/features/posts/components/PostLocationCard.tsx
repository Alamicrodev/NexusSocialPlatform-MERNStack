import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import { MapPin, ExternalLink } from 'lucide-react'
import 'leaflet/dist/leaflet.css'
import type { PostLocation } from '../types'

//used to show post location in a PostCard

export function PostLocationCard({ location }: { location: PostLocation }) {
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}`

  return (
    <div className="mx-3 mb-3 overflow-hidden rounded-md border">
      <div className="h-32 w-full">
        <MapContainer
          center={[location.lat, location.lng]}
          zoom={14}
          zoomControl={false}
          dragging={false}
          scrollWheelZoom={false}
          doubleClickZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={[location.lat, location.lng]} />
        </MapContainer>
      </div>

      <a
        href={directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 bg-muted/50 px-2 py-1.5 text-xs text-foreground hover:bg-muted"
      >
        <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
        <span className="flex-1 truncate">View pinned location</span>
        <ExternalLink className="h-3 w-3 flex-shrink-0" />
      </a>
    </div>
  )
}
