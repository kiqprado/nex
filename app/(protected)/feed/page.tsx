'use client'

import { useEffect, useState } from "react"

import { ActivityDisplayResponse } from "../../types/activity-api"

import { GetActivities } from "../../services/activities/get-activities"

import { Menu } from "../../components/menu"
import { ActivityDisplay } from "../../components/activity-display"

export default function Feed() {
  const [ activities, setActivities ] = useState<ActivityDisplayResponse[]>([])
  const [ loading, setLoading ] = useState(true)

  useEffect(() => {
    async function LoadActivities() {
      try {
        const activities = await GetActivities()
        setActivities(activities)
      } catch(error) {
        console.error(`Failed to Get Activities, ${error}`)
      } finally {
        setLoading(false)
      }
    }

    LoadActivities()
  }, [])

   if(loading) {
    return(
      <span 
        className="block m-auto tracking-wider text-lg"
      >
        Carregando as atividades...
      </span>
    )
  }

  return(
    <div
      className="flex flex-col justify-center gap-3 py-3 overflow-y-auto"
    >
      {activities.length > 0 ? (
        activities.slice().reverse().map(activity => (
          <ActivityDisplay
            key={activity.id}
            activity={activity}
          />
        ))
      ) : (
        <div className="h-svh w-full flex">
          <span className='m-auto block text-center tracking-widest'>
            Você ainda não registrou <br/> atividades.
          </span>
        </div>
      )}
      <Menu/>
    </div>
  )
}