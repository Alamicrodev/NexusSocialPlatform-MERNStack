import { useEffect, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

import { Button } from '@/components/ui/button'
import { Crosshair } from 'lucide-react'
import type { PostLocation } from '../types'

//Allows us to show map in LocationPicker.tsx


// Leaflet's default marker icon breaks under Vite's asset bundling — this restores it
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

function ClickToPlaceMarker({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

// Keep Leaflet's live viewport in sync because MapContainer only reads center/zoom on mount.
function MapViewport({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap()

  useEffect(() => {
    map.setView(center, zoom)
  }, [center, map, zoom])

  return null
}
interface LocationMapPickerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onLocationConfirm: (location: PostLocation) => void
  initial: PostLocation | null                   
}

const DEFAULT_CENTER: [number, number] = [20, 0] // fallback if geolocation isn't available/granted

export function LocationMapPicker({ open, onOpenChange, onLocationConfirm, initial }: LocationMapPickerProps) {
  //open, initial are state var values passed in from parent, 
  //onOpenChange basically triggers setOpen(true/false) in parent. (to make this map picker visiable or nah) 
  //onLocationConfirm basically triggers setLocation in parent component.

  //setting intiial marker, name and mapCenter from passed in intial location. 
  const [marker, setMarker] = useState<{ lat: number; lng: number } | null>(
    initial ? { lat: initial.lat, lng: initial.lng } : null
  )  
  const [mapCenter, setMapCenter] = useState<[number, number]>(
    initial ? [initial.lat, initial.lng] : DEFAULT_CENTER
  )
  const [mapZoom, setMapZoom] = useState(initial ? 13 : 2)

  //getting location from device.
  const useMyLocation = () => {
    navigator.geolocation.getCurrentPosition((position) => {
      const { latitude, longitude } = position.coords
      setMarker({ lat: latitude, lng: longitude })
      setMapCenter([latitude, longitude])
      setMapZoom(15)
    })
  }

  //save 
  const handleConfirm = () => {
    if (!marker) return     
    onLocationConfirm({lat: marker.lat, lng: marker.lng })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-sm">
        <DialogHeader>
          <DialogTitle>Pick a location</DialogTitle>
        </DialogHeader>

        <div className="relative h-64 w-full overflow-hidden rounded-sm border">
          <MapContainer center={mapCenter} zoom={mapZoom} className="h-full w-full">
            <MapViewport center={mapCenter} zoom={mapZoom} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <ClickToPlaceMarker onSelect={(lat, lng) => setMarker({ lat, lng })} />
            {marker && <Marker position={[marker.lat, marker.lng]} />}
          </MapContainer>

          <button
            type="button"
            onClick={useMyLocation}
            className="absolute right-2 top-2 z-[1000] flex cursor-pointer items-center gap-1 rounded-md bg-background/95 px-2 py-1.5 text-xs font-medium text-foreground shadow-md hover:bg-muted"
          >
            <Crosshair className="h-3.5 w-3.5" />
            My location
          </button>
        </div>

        <p className="text-xs text-muted-foreground">Click anywhere on the map to drop a pin, or use your current location.</p>


        <div className="flex justify-end gap-2">
          <Button className="cursor-pointer" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button className="cursor-pointer" onClick={handleConfirm} disabled={!marker}>
            Confirm location
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
