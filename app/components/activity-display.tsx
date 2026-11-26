'use client'
import Link from "next/link"

import { UseAuth } from "../hooks/use-Auth"

import { ActivityDisplayResponse } from "../types/activity-api"

import { FormattedPace } from "../utils/formatter-display-data/formatted-pace"
import { FormattedDistance } from "../utils/formatter-display-data/formatted-distance"
import { FormattedDuration } from "../utils/formatter-display-data/formatted-duration"

import { ThumbsUpIcon, ExportIcon } from "@phosphor-icons/react"

interface IActivityDisplay {
  activity: ActivityDisplayResponse
}

export function ActivityDisplay({activity}: IActivityDisplay) {
  const { user, loading} = UseAuth()
  
  if(loading) {
    return null
  }
  
  if(!user) {
    return null
  }

  return(
    <div
      className="
        relative isolate flex w-full flex-col gap-5
        overflow-hidden rounded-2xl
        bg-[radial-gradient(ellipse_at_top_left,rgba(139,92,246,0.13),transparent_55%),linear-gradient(145deg,#18181b_0%,#09090b_100%)]
        px-5 py-4
        shadow-[0_8px_25px_rgba(0,0,0,0.45),0_12px_35px_rgba(139,92,246,0.09)]
        transition-all duration-300
        hover:shadow-[0_10px_30px_rgba(0,0,0,0.5),0_14px_40px_rgba(139,92,246,0.16)]"
    >
      <Link
        href={`/activities/${activity.id}`}
        className="flex flex-col gap-5"
      >
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 shrink-0 rounded-full bg-red-500 shadow-[0_0_18px_rgba(239,68,68,0.18)]" />

          <div className="flex flex-col justify-center">
            <h4 className="font-semibold text-zinc-100">
              {user.name}
            </h4>

            <span className="text-xs tracking-wide text-zinc-400">
              01 de Setembro às 14:30hrs
            </span>

            <span className="text-xs tracking-wide text-zinc-500">
              São Paulo - SP
            </span>
          </div>
        </div>

        <h2 className="text-base font-semibold tracking-wide text-zinc-100">
          Título da Atividade
        </h2>

        <div className="grid grid-cols-3 gap-2">
          <div className="flex flex-col items-center gap-1">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Distância
            </span>
            <span className="text-sm font-bold tracking-wide text-white">
              {FormattedDistance(activity.distance)}
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Ritmo
            </span>
            <span className="text-sm font-bold tracking-wide text-white">
              {FormattedPace(activity.averageActivePace)}
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Tempo
            </span>
            <span className="text-sm font-bold tracking-wide text-white">
              {FormattedDuration(activity.activeDuration)}
            </span>
          </div>
        </div>
      </Link>

      <div className="flex items-center justify-evenly pt-1">
        <button
          type="button"
          className="text-zinc-400 transition-colors duration-200 hover:text-[#b7ff3c]"
        >
          <ThumbsUpIcon size={23} />
        </button>

        <button
          type="button"
          className="text-zinc-400 transition-colors duration-200 hover:text-[#8b5cf6]"
        >
          <ExportIcon size={23} />
        </button>
      </div>
    </div>
  )
}