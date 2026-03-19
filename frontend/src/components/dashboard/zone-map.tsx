import { MapContainer, TileLayer, Polygon, Tooltip, useMap } from 'react-leaflet'
import { NAIROBI_CENTER, NAIROBI_BOUNDS, nairobiZones, type ZoneData } from '@/data/nairobi-zones'
import 'leaflet/dist/leaflet.css'

interface ZoneMapProps {
  onZoneSelect: (zone: { zoneId: string; name: string; lrPrefix: string }) => void
  selectedZone: string | null
}

function FlyToZone({ zone }: { zone: ZoneData | undefined }) {
  const map = useMap()
  if (zone) {
    map.flyTo(zone.center, 14, { duration: 0.8 })
  }
  return null
}

export default function ZoneMap({ onZoneSelect, selectedZone }: ZoneMapProps) {
  const activeZone = nairobiZones.find(z => z.zoneId === selectedZone)

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              📍 Spatial Zone Selector
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Click a zone on the map to auto-fill the assessment form</p>
          </div>
          {activeZone && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: activeZone.color }} />
              <span className="text-xs font-semibold text-slate-700">{activeZone.zoneId}</span>
            </div>
          )}
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 min-h-[400px] relative">
        <MapContainer
          center={NAIROBI_CENTER}
          zoom={12}
          minZoom={11}
          maxZoom={17}
          maxBounds={NAIROBI_BOUNDS}
          maxBoundsViscosity={1.0}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FlyToZone zone={activeZone} />

          {nairobiZones.map((zone) => {
            const isSelected = zone.zoneId === selectedZone
            return (
              <Polygon
                key={zone.zoneId}
                positions={zone.polygon}
                pathOptions={{
                  color: isSelected ? '#0f172a' : zone.color,
                  weight: isSelected ? 3 : 1.5,
                  fillColor: zone.color,
                  fillOpacity: isSelected ? 0.45 : 0.2,
                  dashArray: isSelected ? undefined : '4',
                }}
                eventHandlers={{
                  click: () => onZoneSelect({
                    zoneId: zone.zoneId,
                    name: zone.name,
                    lrPrefix: zone.lrPrefix,
                  }),
                }}
              >
                <Tooltip sticky>
                  <div className="text-xs">
                    <div className="font-bold">{zone.zoneId}</div>
                    <div className="text-slate-500">{zone.name}</div>
                  </div>
                </Tooltip>
              </Polygon>
            )
          })}
        </MapContainer>
      </div>

      {/* Selected Zone Info */}
      {activeZone && (
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between text-xs">
            <div>
              <span className="text-slate-500">Selected: </span>
              <span className="font-bold text-slate-900">{activeZone.name}</span>
            </div>
            <div>
              <span className="text-slate-500">LR Prefix: </span>
              <span className="font-mono font-bold text-slate-900">{activeZone.lrPrefix}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
