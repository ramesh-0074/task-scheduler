export type TaskCategory = "To Do" | "In Progress" | "Review" | "Completed"

export interface Task {
  id: string
  name: string
  category: TaskCategory
  startDate: Date
  endDate: Date
}

export interface DragSelection {
  startDate: Date | null
  endDate: Date | null
  isSelecting: boolean
}