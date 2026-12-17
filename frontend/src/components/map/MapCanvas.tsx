import L from 'leaflet'
import { HeatLayer } from 'leaflet.heat'
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import {
  LayerGroup,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  ZoomControl,
  useMap,
} from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

import 'leaflet/dist/leaflet.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.css'
import './map.css'

import SeverityBadge from '../SeverityBadge'
import { formatCoordinate } from '../../lib/format'
import {
  INDIA_CENTER,
  INDIA_ZOOM,
  getPotholeExtras,
  severityWeight,
  worstSeverity,
  type MapFocusRequest,
  type MappedPothole,
} from '../../lib/map'
import type { Severity } from '../../services/api'
import { useAppReducedMotion } from '../../store/useMotionStore'

/* -------------------------------------------------------------------------- */
/* Basemap tiles                                                              */
/* -------------------------------------------------------------------------- */

// CARTO's dark_all tiles now return "API KEY REQUIRED" watermarked images
// unless an account key is supplied, so the default is Stadia's keyless
// (localhost) Alidade Smooth Dark style. Override with VITE_MAP_TILE_URL /
// VITE_MAP_ATTRIBUTION (e.g. a keyed CARTO dark_all URL) or set
// VITE_STADIA_API_KEY for non-localhost deployments.
const STADIA_API_KEY = (import.meta.env.VITE_STADIA_API_KEY as string | undefined)?.trim()
const MAP_TILE_URL =
  (import.meta.env.VITE_MAP_TILE_URL as string | undefined)?.trim() ||
  `https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png${
    STADIA_API_KEY ? `?api_key=${encodeURIComponent(STADIA_API_KEY)}` : ''
  }`
const MAP_TILE_ATTRIBUTION =
  (import.meta.env.VITE_MAP_ATTRIBUTION as string | undefined)?.trim() ||
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://stadiamaps.com/">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a>'

/* -------------------------------------------------------------------------- */
/* Leaflet setup                                                              */
/* -------------------------------------------------------------------------- */

// Vite serves Leaflet's marker images as module URLs; point the default icon
// at them so any default marker still renders correctly.
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

/** Icon instance -> severity, so clusters can find the worst severity inside. */
const ICON_SEVERITY = new WeakMap<object, Severity>()

const MARKER_ICONS: Record<Severity, L.DivIcon> = {
  Low: createMarkerIcon('Low'),
  Medium: createMarkerIcon('Medium'),
  High: createMarkerIcon('High'),
}

function createMarkerIcon(severity: Severity): L.DivIcon {
  const icon = L.divIcon({
    className: `rs-marker rs-marker--${severity.toLowerCase()} cursor-pointer`,
    html: '<span class="rs-marker-dot"></span>',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -15],
  })
  ICON_SEVERITY.set(icon, severity)
  return icon
}

function createClusterIcon(cluster: L.MarkerCluster): L.DivIcon {
  const severities = cluster.getAllChildMarkers().map((marker) => {
    const icon = marker.options.icon
    return (icon ? ICON_SEVERITY.get(icon) : undefined) ?? 'Low'
  })
  const severity = worstSeverity(severities)
  const count = cluster.getChildCount()
  const size = count < 10 ? 42 : count < 100 ? 50 : 58

  return L.divIcon({
    className: `rs-cluster rs-cluster--${severity.toLowerCase()} cursor-pointer`,
    html: `<span class="rs-cluster-count">${count}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

/* -------------------------------------------------------------------------- */
/* Heatmap                                                                    */
/* -------------------------------------------------------------------------- */

interface HeatmapLayerProps {
  points: readonly MappedPothole[]
}

/** Severity-weighted heat layer (Low 1 · Medium 2 · High 3). */
function HeatmapLayer({ points }: HeatmapLayerProps) {
  const map = useMap()

  useEffect(() => {
    if (points.length === 0) return

    // leaflet.heat 1.x's bundled declaration targets Leaflet 2's generic Layer;
    // at runtime the instance is a regular L.Layer with addTo/remove.
    const layer = new HeatLayer(
      points.map(
        (pothole) =>
          [pothole.lat, pothole.lon, severityWeight(pothole.severity)] as L.LatLngTuple,
      ),
      {
        radius: 42,
        blur: 30,
        minOpacity: 0.3,
        max: 3,
        maxZoom: 18,
        gradient: {
          0.2: '#22d3ee',
          0.45: '#22c55e',
          0.7: '#f59e0b',
          1: '#ef4444',
        },
      },
    ) as unknown as L.Layer

    layer.addTo(map)
    return () => {
      layer.remove()
    }
  }, [map, points])

  return null
}

/* -------------------------------------------------------------------------- */
/* Map behaviour (fit bounds + fly to a selected pothole)                     */
/* -------------------------------------------------------------------------- */

interface MapControllerProps {
  potholes: readonly MappedPothole[]
  fitKey: string
  clustersOn: boolean
  focusRequest: MapFocusRequest | null
  markers: Map<string, L.Marker>
  clusterRef: RefObject<L.MarkerClusterGroup | null>
}

function MapController({
  potholes,
  fitKey,
  clustersOn,
  focusRequest,
  markers,
  clusterRef,
}: MapControllerProps) {
  const map = useMap()
  const reduceMotion = useAppReducedMotion()
  const lastFitKey = useRef<string | null>(null)

  // Read the latest cluster setting at reveal time. Keeping it in a ref (rather
  // than the focus effect's deps) means toggling clusters never replays the
  // previous fly-to / popup after the user has already closed it.
  const clustersOnRef = useRef(clustersOn)
  useEffect(() => {
    clustersOnRef.current = clustersOn
  }, [clustersOn])

  // Fit the view to every visible marker whenever the plotted set changes.
  useEffect(() => {
    if (potholes.length === 0 || lastFitKey.current === fitKey) return
    lastFitKey.current = fitKey

    const bounds = L.latLngBounds(
      potholes.map((pothole) => L.latLng(pothole.lat, pothole.lon)),
    )
    const wideLayout = window.innerWidth >= 1024

    map.fitBounds(bounds, {
      paddingTopLeft: wideLayout ? [408, 32] : [28, 28],
      paddingBottomRight: [28, 48],
      maxZoom: 16,
      animate: !reduceMotion,
      duration: reduceMotion ? 0 : 0.8,
    })
  }, [fitKey, map, potholes, reduceMotion])

  // Fly to the pothole chosen in the side panel and open its popup.
  useEffect(() => {
    if (!focusRequest) return
    const marker = markers.get(focusRequest.key)
    if (!marker) return

    let cancelled = false
    let fallbackTimer = 0

    const reveal = () => {
      if (cancelled) return
      if (clustersOnRef.current && clusterRef.current) {
        clusterRef.current.zoomToShowLayer(marker, () => {
          if (!cancelled) marker.openPopup()
        })
      } else {
        marker.openPopup()
      }
    }

    const target = L.latLng(focusRequest.lat, focusRequest.lon)
    const targetZoom = Math.max(map.getZoom(), 16)
    const alreadyThere =
      map.getCenter().distanceTo(target) < 10 && map.getZoom() >= targetZoom

    if (alreadyThere) {
      reveal()
      return
    }

    if (reduceMotion) {
      map.setView(target, targetZoom, { animate: false })
      reveal()
      return
    }

    const handleMoveEnd = () => {
      map.off('moveend', handleMoveEnd)
      window.clearTimeout(fallbackTimer)
      reveal()
    }

    map.once('moveend', handleMoveEnd)
    map.flyTo(target, targetZoom, { duration: 0.85, easeLinearity: 0.22 })
    // Safety net: moveend can be skipped if the map is already animating.
    fallbackTimer = window.setTimeout(() => {
      map.off('moveend', handleMoveEnd)
      reveal()
    }, 1200)

    return () => {
      cancelled = true
      map.off('moveend', handleMoveEnd)
      window.clearTimeout(fallbackTimer)
    }
  }, [clusterRef, focusRequest, map, markers, reduceMotion])

  return null
}

/* -------------------------------------------------------------------------- */
/* Marker                                                                     */
/* -------------------------------------------------------------------------- */

interface PotholeMarkerProps {
  pothole: MappedPothole
  markers: Map<string, L.Marker>
  onSelect: (key: string) => void
}

function PotholeMarker({ pothole, markers, onSelect }: PotholeMarkerProps) {
  const setMarkerRef = useCallback(
    (marker: L.Marker | null) => {
      if (marker) markers.set(pothole.key, marker)
      else markers.delete(pothole.key)
    },
    [markers, pothole.key],
  )

  const handleClick = useCallback(() => {
    onSelect(pothole.key)
  }, [onSelect, pothole.key])

  return (
    <Marker
      ref={setMarkerRef}
      position={[pothole.lat, pothole.lon]}
      icon={MARKER_ICONS[pothole.severity]}
      title={`Pothole #${pothole.id} — ${pothole.severity} severity`}
      alt={`Pothole #${pothole.id}, ${pothole.severity} severity`}
      eventHandlers={{ click: handleClick }}
    >
      <Popup className="rs-popup" maxWidth={320} autoPanPadding={[24, 24]}>
        <PotholePopup pothole={pothole} />
      </Popup>
    </Marker>
  )
}

function PotholePopup({ pothole }: { pothole: MappedPothole }) {
  const extras = getPotholeExtras(pothole)

  return (
    <div className="min-w-[190px] max-w-[280px]">
      <div className="flex items-start justify-between gap-4 pr-6">
        <div>
          <p className="font-display text-[13px] font-semibold text-white">
            Pothole #{pothole.id}
          </p>
          <p className="mt-0.5 font-mono text-[9px] tracking-[0.16em] text-slate-500 uppercase">
            GPS tagged
          </p>
        </div>
        <SeverityBadge severity={pothole.severity} />
      </div>

      <dl className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-[11px]">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-slate-500">Latitude</dt>
          <dd className="font-mono text-slate-200">{formatCoordinate(pothole.lat)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-slate-500">Longitude</dt>
          <dd className="font-mono text-slate-200">{formatCoordinate(pothole.lon)}</dd>
        </div>
        {extras.map((extra) => (
          <div key={extra.label} className="flex items-center justify-between gap-4">
            <dt className="text-slate-500">{extra.label}</dt>
            <dd className="text-right font-mono text-slate-200">{extra.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Map canvas                                                                 */
/* -------------------------------------------------------------------------- */

export interface MapCanvasProps {
  potholes: readonly MappedPothole[]
  clustersOn: boolean
  heatmapOn: boolean
  focusRequest: MapFocusRequest | null
  onMarkerSelect: (key: string) => void
}

export default function MapCanvas({
  potholes,
  clustersOn,
  heatmapOn,
  focusRequest,
  onMarkerSelect,
}: MapCanvasProps) {
  const [markers] = useState(() => new Map<string, L.Marker>())
  const clusterRef = useRef<L.MarkerClusterGroup | null>(null)

  const fitKey = useMemo(
    () =>
      potholes
        .map((pothole) => `${pothole.key}:${pothole.lat.toFixed(5)},${pothole.lon.toFixed(5)}`)
        .join('|'),
    [potholes],
  )

  const markerNodes = potholes.map((pothole) => (
    <PotholeMarker
      key={pothole.key}
      pothole={pothole}
      markers={markers}
      onSelect={onMarkerSelect}
    />
  ))

  return (
    <MapContainer
      center={INDIA_CENTER}
      zoom={INDIA_ZOOM}
      minZoom={3}
      maxZoom={19}
      zoomControl={false}
      worldCopyJump
      className="rs-map-canvas h-full w-full"
    >
      <TileLayer
        url={MAP_TILE_URL}
        attribution={MAP_TILE_ATTRIBUTION}
        maxZoom={20}
        detectRetina
      />

      <ZoomControl position="bottomright" />

      {heatmapOn && <HeatmapLayer points={potholes} />}

      {clustersOn ? (
        <MarkerClusterGroup
          ref={clusterRef}
          iconCreateFunction={createClusterIcon}
          maxClusterRadius={60}
          showCoverageOnHover={false}
          spiderfyOnMaxZoom
          zoomToBoundsOnClick
          removeOutsideVisibleBounds
        >
          {markerNodes}
        </MarkerClusterGroup>
      ) : (
        <LayerGroup>{markerNodes}</LayerGroup>
      )}

      <MapController
        potholes={potholes}
        fitKey={fitKey}
        clustersOn={clustersOn}
        focusRequest={focusRequest}
        markers={markers}
        clusterRef={clusterRef}
      />
    </MapContainer>
  )
}
