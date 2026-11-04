
'use client'

import {createContext, useState, useEffect, useMemo, useCallback, useReducer, useRef, type ReactNode} from "react"

import { CreateInitialActivity, Activity } from "../types/activity"
import { ActivityResponse } from "../types/activity-api"
import { WorkOutActivityState } from "../types/workout-state"
import { WorkoutRunTime } from "../types/workout-runtime"
import { WorkoutCategory } from "../types/workout-category"
import { CurrentPosition } from "../types/location"

import { UserLocation } from "../hooks/use-User-Location"
import { WorkOutTimer } from "../hooks/use-Workout-Timer"

import { IsValidPosition } from "../utils/location-setup/is-valid-position"
import { IsTrackablePosition } from "../utils/location-setup/is-trackable-position"
import { CalculateDistance } from "../utils/location-setup/calculate-distance"
import { CalculateElevate } from "../utils/location-setup/calculate-elevate"
import { CalculateSpeed } from "../utils/workout-setup/calculate-speed"
import { CalculatePace } from "../utils/workout-setup/calculate-pace"

import { CreateActivity } from "../services/activities/create-activity"

interface IWorkOutContextData {
  activity: Activity
  workoutState: WorkOutActivityState
  elapsedSeconds: number
  activeSeconds: number
  runtime: WorkoutRunTime
  position: CurrentPosition | null

  SetWorkoutCategory(category: WorkoutCategory): void
  StartWorkout(): void
  PauseWorkout(): void
  ResumeWorkout(): void
  StopWorkout(mapSnapshot: string | null): void
  FinishWorkout(): Promise<ActivityResponse>
  ResetWorkout(): void
}

export const WorkoutContext = createContext<IWorkOutContextData | null>(null)

interface WorkoutProviderProps {
  children: ReactNode
}

interface WorkoutData {
  activity: Activity
  runtime: WorkoutRunTime
}

type WorkoutAction =
  | { type: 'set-activity'; activity: Activity }
  | { type: 'set-runtime'; runtime: WorkoutRunTime }
  | { type: 'process-position'; position: CurrentPosition }
  | { type: 'reset' }

function WorkoutReducer(state: WorkoutData, action: WorkoutAction): WorkoutData {
  switch (action.type) {
    case 'set-activity':
      return { ...state, activity: action.activity }

    case 'set-runtime':
      return { ...state, runtime: action.runtime }

    case 'reset':
      return {
        activity: CreateInitialActivity(),
        runtime: { currentSpeed: 0, currentPace: 0 }
      }

    case 'process-position': {
      const position = action.position
      const prev = state.activity
      const lastPosition = prev.path.at(-1)

      if (!lastPosition) {
        return {
          ...state,
          activity: { ...prev, path: [position] }
        }
      }

      if (
        lastPosition.latitude === position.latitude &&
        lastPosition.longitude === position.longitude
      ) {
        return state
      }

      const segmentDistance = CalculateDistance(lastPosition, position)
      const segmentDuration = (position.timestamp - lastPosition.timestamp) / 1000

      if (segmentDuration <= 0) return state

      const currentSpeed = CalculateSpeed(segmentDistance, segmentDuration)
      const currentPace = CalculatePace(segmentDistance, segmentDuration)
      const elevationGain = CalculateElevate(lastPosition, position)

      const totalDistance = prev.distance + segmentDistance
      const totalActiveDuration = prev.activeDuration + segmentDuration

      return {
        activity: {
          ...prev,
          path: [...prev.path, position],
          distance: totalDistance,
          activeDuration: totalActiveDuration,
          averageSpeed: CalculateSpeed(totalDistance, totalActiveDuration),
          averageActivePace: CalculatePace(totalDistance, totalActiveDuration),
          elevationGain: prev.elevationGain + elevationGain,
          maxSpeed: Math.max(prev.maxSpeed, currentSpeed),
          minSpeed: prev.minSpeed === 0
            ? currentSpeed
            : Math.min(prev.minSpeed, currentSpeed)
        },
        runtime: {
          currentPace,
          currentSpeed
        }
      }
    }
  }
}

export function WorkOutProvider({ children }: WorkoutProviderProps) {
  const [workoutData, dispatch] = useReducer(WorkoutReducer, {
    activity: CreateInitialActivity(),
    runtime: { currentSpeed: 0, currentPace: 0 }
  })

  const { activity, runtime } = workoutData
  const [workoutState, setWorkoutState] = useState<WorkOutActivityState>('idle')
  const workoutStateRef = useRef<WorkOutActivityState>('idle')

  const { position, StartTracking, StopTracking } = UserLocation()
  const { elapsedSeconds, activeSeconds, ResetTimer } = WorkOutTimer(workoutState)

  const UpdateActivity = useCallback((nextActivity: Activity) => {
    dispatch({ type: 'set-activity', activity: nextActivity })
  }, [])

  const UpdateWorkoutState = useCallback((nextState: WorkOutActivityState) => {
    workoutStateRef.current = nextState
    setWorkoutState(nextState)
  }, [])

  // GPS
  useEffect(() => {
    StartTracking()
    return () => StopTracking()
  }, [StartTracking, StopTracking])

  // PATH GPS PROCESS
  useEffect(() => {
    if (workoutState !== 'running') return
    if (!position) return
    if (!IsValidPosition(position)) return
    if (!IsTrackablePosition(position)) return

    dispatch({ type: 'process-position', position })
  }, [position, workoutState])

  const SetWorkoutCategory = useCallback((category: WorkoutCategory) => {
    if (workoutStateRef.current !== 'idle') return

    UpdateActivity({
      ...activity,
      category
    })
  }, [activity, UpdateActivity])

  const StartWorkout = useCallback(() => {
    if (!position || !IsValidPosition(position)) return

    if (!activity.category) {
      alert("Selecione uma categoria")
      return
    }

    dispatch({
      type: 'set-runtime',
      runtime: { currentSpeed: 0, currentPace: 0 }
    })

    UpdateActivity({
      ...activity,
      id: crypto.randomUUID(),
      startedAt: new Date(),
      finishedAt: null,
      path: [position],
      distance: 0,
      totalDuration: 0,
      activeDuration: 0,
      elevationGain: 0,
      averagePace: 0,
      averageSpeed: 0,
      averageActivePace: 0,
      maxSpeed: 0,
      minSpeed: 0,
      calories: 0,
      steps: 0
    })

    UpdateWorkoutState('running')
  }, [position, activity, UpdateActivity, UpdateWorkoutState])

  const PauseWorkout = useCallback(() => {
    UpdateWorkoutState('paused')
  }, [UpdateWorkoutState])

  const ResumeWorkout = useCallback(() => {
    UpdateWorkoutState('running')
  }, [UpdateWorkoutState])

  const StopWorkout = useCallback((mapSnapshot: string | null) => {
    UpdateWorkoutState('stopped')

    UpdateActivity({
      ...activity,
      totalDuration: elapsedSeconds,
      activeDuration: activeSeconds,
      averagePace: CalculatePace(activity.distance, elapsedSeconds),
      mapSnapshot
    })
  }, [activity, elapsedSeconds, activeSeconds, UpdateActivity, UpdateWorkoutState])

  const FinishWorkout = useCallback(async (): Promise<ActivityResponse> => {
    const finishedActivity: Activity = {
      ...activity,
      finishedAt: new Date(),
      totalDuration: elapsedSeconds,
      activeDuration: activeSeconds,
      averagePace: CalculatePace(activity.distance, elapsedSeconds),
      averageActivePace: CalculatePace(activity.distance, activeSeconds)
    }

    const createdActivity = await CreateActivity(finishedActivity)

    UpdateActivity(finishedActivity)
    UpdateWorkoutState('finished')

    return createdActivity
  }, [activity, elapsedSeconds, activeSeconds, UpdateActivity, UpdateWorkoutState])

  const ResetWorkout = useCallback(() => {
    UpdateWorkoutState('idle')
    ResetTimer()
    dispatch({ type: 'reset' })
  }, [ResetTimer, UpdateWorkoutState])

  const value = useMemo(() => ({
    activity,
    workoutState,
    elapsedSeconds,
    activeSeconds,
    runtime,
    position,
    SetWorkoutCategory,
    StartWorkout,
    PauseWorkout,
    ResumeWorkout,
    StopWorkout,
    FinishWorkout,
    ResetWorkout
  }), [
    activity,
    workoutState,
    elapsedSeconds,
    activeSeconds,
    runtime,
    position,
    SetWorkoutCategory,
    StartWorkout,
    PauseWorkout,
    ResumeWorkout,
    StopWorkout,
    FinishWorkout,
    ResetWorkout
  ])

  return (
    <WorkoutContext.Provider value={value}>
      {children}
    </WorkoutContext.Provider>
  )
}
