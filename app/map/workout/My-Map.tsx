'use client'

import Map, {MapRef } from 'react-map-gl/maplibre'
import maplibregl from 'maplibre-gl'

import { UserMarker } from '../workout/User-Marker'
import { WorkOutPath } from '../workout/WorkOut-Path'
import { CameraController } from './Camera-Controller'

import { InitialMapView } from '../../utils/initial-map-view'

interface IMyMap {
  mapRef: React.RefObject<MapRef | null>
}

export function MyMap({ mapRef} : IMyMap) {
  return(
     <Map
      ref={mapRef}
      mapLib={maplibregl}
      canvasContextAttributes={{
        preserveDrawingBuffer: true
      }}
      initialViewState={InitialMapView}
      mapStyle="https://tiles.openfreemap.org/styles/liberty"
      style={{
        width: '100%',
        height: '100%',
      }}
    >
      <CameraController
        mapRef={mapRef}
      />
      <UserMarker/>
      <WorkOutPath/>
    </Map>
  )
}