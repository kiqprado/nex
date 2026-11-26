import { Activity } from "../types/activity"
import { WorkoutRunTime } from "../types/workout-runtime"

import { FormattedDistance } from "../utils/formatter-display-data/formatted-distance"
import { FormattedPace } from "../utils/formatter-display-data/formatted-pace"
import { FormattedTimer } from "../utils/formatter-display-data/formatted-timer"

interface IWorkoutStatsBar {
  activity: Activity
  runtime: WorkoutRunTime
  activeTimer: number
}

export function WorkoutStatsBar({activity, runtime, activeTimer}: IWorkoutStatsBar) {
  return(
  <div
    className="
      absolute bottom-[18%] left-1/2 -translate-x-1/2
      w-[96%] rounded-xl
      bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.13),transparent_75%),linear-gradient(145deg,#18181b_0%,#09090b_100%)]
      px-6 py-2
      shadow-[0_8px_25px_rgba(0,0,0,0.4),0_8px_30px_rgba(139,92,246,0.09)]"
  >
    <div className="flex w-full gap-8 items-baseline">
      <div className="w-1/3 flex flex-col items-center">
        <span className="text-lg tabular-nums tracking-widest">
          {FormattedPace(runtime.currentPace)}
        </span>
        <h5 className="text-zinc-400 tracking-widest text-sm font-black">
          Ritmo
        </h5>
      </div>

      <div className="w-1/3 flex flex-col items-center">
        <span className="text-3xl tabular-nums tracking-wide">
          {FormattedDistance(activity.distance)}
          <small className="ml-0.5 text-xs">km</small>
        </span>
        <h5 className="text-zinc-400 tracking-widest text-sm font-black">
          Distância
        </h5>
      </div>

      <div className="w-1/3 flex flex-col items-center">
        <span className="text-lg tabular-nums tracking-widest">
          {FormattedTimer(activeTimer)}
        </span>
        <h5 className="text-zinc-400 tracking-widest text-sm font-black">
          Tempo
        </h5>
      </div>
    </div>
  </div>
  )
}