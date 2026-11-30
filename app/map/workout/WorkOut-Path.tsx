'use client'

import { useMemo } from "react"
import { useWorkout } from "@/app/hooks/use-Workout"
import type { Feature, LineString } from "geojson"
import { Layer, Source } from "react-map-gl/maplibre"

export function WorkOutPath() {
  const { activity } = useWorkout()

  const routeGeoJson = useMemo<Feature<LineString>>(() => {
    return {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: activity.path.map((point) => [
          point.longitude,
          point.latitude
        ])
      }
    }
  }, [activity.path])

  if(activity.path.length < 2) {
    return null
  }

  return(
    <Source
      id="workout-route"
      type="geojson"
      data={routeGeoJson}
    >
      <Layer
        id="workout-route-line"
        type="line"
        layout={{
          'line-cap': 'round',
          'line-join': 'round',
        }}  
        paint={{
          'line-color': '#22d3ee',
          'line-width': 6,
          'line-opacity': 0.9, 
        }}
      />
    </Source>
  )
}