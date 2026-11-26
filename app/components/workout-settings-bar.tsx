'use client'

import { WorkOutActivityState } from '../types/workout-state'

import { Button } from '../elements/button'
import { ButtonCategory } from '../elements/button-category'
import { PlayIcon, PauseIcon, StopIcon } from '@phosphor-icons/react'

interface IWorkoutSettingsBar {
  workoutState: WorkOutActivityState
  StartWorkout: () => void
  PauseWorkout: () => void
  ResumeWorkout: () => void
  OnStopWorkout: () =>  void
}

export function WorkoutSettingsBar({ 
  workoutState,
  StartWorkout,
  PauseWorkout,
  ResumeWorkout,
  OnStopWorkout
}: IWorkoutSettingsBar) {
  
  function HandleWorkoutToggleState() {
    if( workoutState === 'idle') {
      StartWorkout()
      return
    }

    if(workoutState === 'running') {
      PauseWorkout()
      return
    }

    ResumeWorkout()
  }

  function HandleStopWorkout() {
    OnStopWorkout()
  }

  return(
    <div
      className="
        absolute z-10 bottom-0
        h-[15%] w-full
        flex items-center justify-between px-12
        rounded-t-2xl
        bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.13),transparent_75%),linear-gradient(180deg,#18181b_0%,#09090b_100%)]
        shadow-[0_-8px_25px_rgba(0,0,0,0.4),0_-8px_30px_rgba(139,92,246,0.09)]"
    >
      <ButtonCategory/>

      <Button
        onClick={HandleWorkoutToggleState}
        icon={ workoutState === 'running' ? <PauseIcon/> : <PlayIcon/>}
        bgColor='blue'
      />
      
      <Button
        onClick={HandleStopWorkout}
        visible={workoutState !== 'idle'}
        icon={<StopIcon/>}
        bgColor='violet'
      />     
    </div>
  )
}