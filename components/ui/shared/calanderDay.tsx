'use client'
import { Task } from "@/planner.types"
import { useDroppable } from "@dnd-kit/core"
import { format, isSameDay, isWithinInterval, startOfDay } from "date-fns"
import { TaskBar } from "./taskBar"

export function CalendarDay({
    date,
    tasks,
    onTaskEdit,
    isInSelection,
    onMouseDown,
    onMouseEnter,
    onMouseUp,
  }: {
    date: Date
    tasks: Task[]
    onTaskEdit: (task: Task) => void
    isSelecting: boolean
    isInSelection: boolean
    onMouseDown: (date: Date) => void
    onMouseEnter: (date: Date) => void
    onMouseUp: () => void
  }) {
    const { setNodeRef } = useDroppable({
      id: format(date, "yyyy-MM-dd"),
      data: { date },
    })
  
    const dayTasks = tasks.filter((task) =>
      isWithinInterval(date, { start: startOfDay(task.startDate), end: startOfDay(task.endDate) }),
    )
  
    const isToday = isSameDay(date, new Date())
  
    return (
      <div
        ref={setNodeRef}
        className={`
          border border-gray-200 p-2 min-h-[120px] cursor-pointer transition-colors
          ${isInSelection ? "bg-blue-100 border-blue-300" : "hover:bg-gray-50"}
          ${isToday ? "bg-blue-50 border-blue-200" : ""}
        `}
        onMouseDown={() => onMouseDown(date)}
        onMouseEnter={() => onMouseEnter(date)}
        onMouseUp={onMouseUp}
      >
        <div className={`text-sm font-medium mb-2 ${isToday ? "text-blue-600" : "text-gray-700"}`}>
          {format(date, "d")}
        </div>
        <div className="space-y-1">
          {dayTasks.map((task) => (
            <TaskBar key={task.id} task={task} onEdit={onTaskEdit} />
          ))}
        </div>
      </div>
    )
  }