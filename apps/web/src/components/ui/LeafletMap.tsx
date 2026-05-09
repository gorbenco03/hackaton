import L from 'leaflet'
import { useEffect, useRef } from 'react'

export interface MapVenue {
  id: string
  name: string
  lat: number
  lng: number
  emoji: string
  rating?: number
  price?: string
}

interface LeafletMapProps {
  center: [number, number]
  venues: MapVenue[]
  selectedId?: string | null
  onSelect?: (id: string) => void
  userLat?: number
  userLng?: number
  flyToSelected?: boolean
}

function makeVenueIcon(emoji: string, selected: boolean) {
  const size = selected ? 44 : 36
  return L.divIcon({
    html: `<div style="width:${size}px;height:${size}px;background:${selected ? 'rgba(181,255,71,0.25)' : 'rgba(110,168,255,0.15)'};border:2px solid ${selected ? '#b5ff47' : 'rgba(110,168,255,0.6)'};border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:${selected ? 22 : 18}px;box-shadow:0 2px 12px rgba(0,0,0,0.4)">${emoji}</div>`,
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

const blueIcon = L.divIcon({
  html: `<div style="width:24px;height:24px;background:rgba(110,168,255,0.9);border:2px solid #6ea8ff;border-radius:50%;box-shadow:0 0 12px rgba(110,168,255,0.6)"></div>`,
  className: '',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
})

export function LeafletMap({ center, venues, selectedId, onSelect, userLat, userLng, flyToSelected }: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<Map<string, L.Marker>>(new Map())
  const userMarkerRef = useRef<L.Marker | null>(null)

  // Init map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, { zoomControl: true }).setView(center, 13)
    mapRef.current = map

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
      maxZoom: 19,
    }).addTo(map)

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  // User location marker
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (userMarkerRef.current) {
      userMarkerRef.current.remove()
      userMarkerRef.current = null
    }
    if (userLat && userLng) {
      const m = L.marker([userLat, userLng], { icon: blueIcon })
        .addTo(map)
        .bindPopup('<div style="font-family:sans-serif;font-size:12px">📍 You are here</div>')
      userMarkerRef.current = m
    }
  }, [userLat, userLng])

  // Venue markers
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    // Remove old markers not in current venues
    const currentIds = new Set(venues.map(v => v.id))
    markersRef.current.forEach((m, id) => {
      if (!currentIds.has(id)) { m.remove(); markersRef.current.delete(id) }
    })

    // Add/update markers
    venues.forEach(v => {
      const isSelected = v.id === selectedId
      const existing = markersRef.current.get(v.id)
      if (existing) {
        existing.setIcon(makeVenueIcon(v.emoji, isSelected))
      } else {
        const m = L.marker([v.lat, v.lng], { icon: makeVenueIcon(v.emoji, isSelected) })
          .addTo(map)
          .bindPopup(`<div style="font-family:sans-serif;min-width:140px"><div style="font-weight:700;font-size:13px;margin-bottom:4px">${v.name}</div>${v.rating ? `<div style="font-size:11px;color:#888">★ ${v.rating}${v.price ? ' · ' + v.price : ''}</div>` : ''}</div>`)
        m.on('click', () => onSelect?.(v.id))
        markersRef.current.set(v.id, m)
      }
    })
  }, [venues, selectedId, onSelect])

  // Fly to selected
  useEffect(() => {
    const map = mapRef.current
    if (!map || !flyToSelected || !selectedId) return
    const v = venues.find(x => x.id === selectedId)
    if (v) map.flyTo([v.lat, v.lng], 15, { duration: 0.8 })
  }, [selectedId, flyToSelected])

  return <div ref={containerRef} style={{ width: '100%', height: '100%', background: '#161821' }} />
}
