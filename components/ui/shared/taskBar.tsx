'use client'
import { Task } from "@/planner.types";
import { CATEGORY_COLORS } from "@/utils/filterata";
import { useDraggable } from "@dnd-kit/core";

export function TaskBar({ task, onEdit }: { task: Task; onEdit: (task: Task) => void }) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
      id: task.id,
      data: { type: "task", task },
    })
  
    const style = transform
      ? {
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
          opacity: isDragging ? 0.5 : 1,
        }
      : undefined
  
    return (
      <div
        ref={setNodeRef}
        style={style}
        {...listeners}
        {...attributes}
        className={`${CATEGORY_COLORS[task.category]} text-white text-xs p-1 rounded cursor-move mb-1 truncate hover:opacity-80 transition-opacity`}
        onClick={(e) => {
          e.stopPropagation()
          onEdit(task)
        }}
      >
        {task.name}
      </div>
    )
  }