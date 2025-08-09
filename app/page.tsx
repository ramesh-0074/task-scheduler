'use client'
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarDay } from "@/components/ui/shared/calanderDay";
import { DragSelection, Task, TaskCategory } from "@/planner.types";
import { CATEGORY_COLORS, CATEGORY_TEXT_COLORS } from "@/utils/filterata";
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent } from "@dnd-kit/core";
import { addDays, eachDayOfInterval, endOfMonth, format, isWithinInterval, startOfMonth } from "date-fns";
import { Calendar, ChevronLeft, ChevronRight, Filter, Search } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

export default function TaskPlanner() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [tasks, setTasks] = useState<Task[]>([])
  const [dragSelection, setDragSelection] = useState<DragSelection>({
    startDate: null,
    endDate: null,
    isSelecting: false,
  })
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [newTaskName, setNewTaskName] = useState("")
  const [newTaskCategory, setNewTaskCategory] = useState<TaskCategory>("To Do")
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilters, setCategoryFilters] = useState<TaskCategory[]>([
    "To Do",
    "In Progress",
    "Review",
    "Completed",
  ])
  const [timeFilter, setTimeFilter] = useState<string>("all")
  const [draggedTask, setDraggedTask] = useState<Task | null>(null)

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const calendarDays = eachDayOfInterval({ start: monthStart, end: monthEnd })

  // Add padding days to complete the grid
  const startDay = monthStart.getDay()
  const endDay = monthEnd.getDay()
  const paddingStart = Array.from({ length: startDay }, (_, i) => addDays(monthStart, -(startDay - i)))
  const paddingEnd = Array.from({ length: 6 - endDay }, (_, i) => addDays(monthEnd, i + 1))
  const allDays = [...paddingStart, ...calendarDays, ...paddingEnd]

  const filteredTasks = useMemo(() => {
    let filtered = tasks

    // Category filter
    filtered = filtered.filter((task) => categoryFilters.includes(task.category))

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter((task) => task.name.toLowerCase().includes(searchQuery.toLowerCase()))
    }

    // Time filter
    if (timeFilter !== "all") {
      const now = new Date()
      const weeks = Number.parseInt(timeFilter)
      const filterDate = addDays(now, weeks * 7)
      filtered = filtered.filter((task) => task.startDate <= filterDate || task.endDate <= filterDate)
    }

    return filtered
  }, [tasks, categoryFilters, searchQuery, timeFilter])

  const handleMouseDown = useCallback((date: Date) => {
    setDragSelection({
      startDate: date,
      endDate: date,
      isSelecting: true,
    })
  }, [])

  const handleMouseEnter = useCallback(
    (date: Date) => {
      if (dragSelection.isSelecting && dragSelection.startDate) {
        const start = dragSelection.startDate <= date ? dragSelection.startDate : date
        const end = dragSelection.startDate <= date ? date : dragSelection.startDate
        setDragSelection((prev:any) => ({
          ...prev,
          startDate: start,
          endDate: end,
        }))
      }
    },
    [dragSelection.isSelecting, dragSelection.startDate],
  )

  const handleMouseUp = useCallback(() => {
    if (dragSelection.isSelecting && dragSelection.startDate && dragSelection.endDate) {
      setShowTaskModal(true)
    }
    setDragSelection((prev:any) => ({ ...prev, isSelecting: false }))
  }, [dragSelection])

  const handleCreateTask = () => {
    if (newTaskName && dragSelection.startDate && dragSelection.endDate) {
      const newTask: Task = {
        id: Date.now().toString(),
        name: newTaskName,
        category: newTaskCategory,
        startDate: dragSelection.startDate,
        endDate: dragSelection.endDate,
      }
      setTasks((prev) => [...prev, newTask])
      setNewTaskName("")
      setNewTaskCategory("To Do")
      setShowTaskModal(false)
      setDragSelection({ startDate: null, endDate: null, isSelecting: false })
    }
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setNewTaskName(task.name)
    setNewTaskCategory(task.category)
    setShowTaskModal(true)
  }

  const handleUpdateTask = () => {
    if (editingTask && newTaskName) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === editingTask.id ? { ...task, name: newTaskName, category: newTaskCategory } : task,
        ),
      )
      setEditingTask(null)
      setNewTaskName("")
      setNewTaskCategory("To Do")
      setShowTaskModal(false)
    }
  }

  const handleDeleteTask = () => {
    if (editingTask) {
      setTasks((prev) => prev.filter((task) => task.id !== editingTask.id))
      setEditingTask(null)
      setShowTaskModal(false)
    }
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    if (active.data.current?.type === "task") {
      setDraggedTask(active.data.current.task)
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setDraggedTask(null)

    if (!over || !active.data.current?.task) return

    const task = active.data.current.task as Task
    const newDate = over.data.current?.date as Date

    if (newDate) {
      const taskDuration = Math.ceil((task.endDate.getTime() - task.startDate.getTime()) / (1000 * 60 * 60 * 24))
      const newEndDate = addDays(newDate, taskDuration)

      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, startDate: newDate, endDate: newEndDate } : t)))
    }
  }

  const isDateInSelection = (date: Date) => {
    if (!dragSelection.startDate || !dragSelection.endDate) return false
    return isWithinInterval(date, {
      start: dragSelection.startDate,
      end: dragSelection.endDate,
    })
  }

  const toggleCategoryFilter = (category: TaskCategory) => {
    setCategoryFilters((prev) => (prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]))
  }

  return (
    <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="container mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Calendar className="w-8 h-8" />
                Task Planner
              </h1>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentDate((prev) => addDays(startOfMonth(prev), -1))}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <h2 className="text-xl font-semibold min-w-[200px] text-center">{format(currentDate, "MMMM yyyy")}</h2>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentDate((prev) => addDays(endOfMonth(prev), 1))}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filters Panel */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Filter className="w-5 h-5" />
                    Filters
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Search */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Search Tasks</Label>
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                      <Input
                        placeholder="Search by name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  {/* Category Filters */}
                  <div>
                    <Label className="text-sm font-medium mb-3 block">Categories</Label>
                    <div className="space-y-2">
                      {(["To Do", "In Progress", "Review", "Completed"] as TaskCategory[]).map((category) => (
                        <div key={category} className="flex items-center space-x-2">
                          <Checkbox
                            id={category}
                            checked={categoryFilters.includes(category)}
                            onCheckedChange={() => toggleCategoryFilter(category)}
                          />
                          <Label htmlFor={category} className="text-sm flex items-center gap-2">
                            <div className={`w-3 h-3 rounded ${CATEGORY_COLORS[category]}`} />
                            {category}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Time Filters */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Time Range</Label>
                    <Select value={timeFilter} onValueChange={setTimeFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Tasks</SelectItem>
                        <SelectItem value="1">Within 1 week</SelectItem>
                        <SelectItem value="2">Within 2 weeks</SelectItem>
                        <SelectItem value="3">Within 3 weeks</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Task Summary */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Summary</Label>
                    <div className="space-y-2">
                      {(["To Do", "In Progress", "Review", "Completed"] as TaskCategory[]).map((category) => {
                        const count = filteredTasks.filter((t) => t.category === category).length
                        return (
                          <div key={category} className="flex justify-between items-center">
                            <span className={`text-sm ${CATEGORY_TEXT_COLORS[category]}`}>{category}</span>
                            <Badge variant="secondary">{count}</Badge>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Calendar */}
            <div className="lg:col-span-3">
              <Card>
                <CardContent className="p-6">
                  {/* Calendar Header */}
                  <div className="grid grid-cols-7 gap-px mb-2">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                      <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Calendar Grid */}
                  <div className="grid grid-cols-7 gap-px bg-gray-200 rounded-lg overflow-hidden">
                    {allDays.map((date, index) => (
                      <CalendarDay
                        key={index}
                        date={date}
                        tasks={filteredTasks}
                        onTaskEdit={handleEditTask}
                        isSelecting={dragSelection.isSelecting}
                        isInSelection={isDateInSelection(date)}
                        onMouseDown={handleMouseDown}
                        onMouseEnter={handleMouseEnter}
                        onMouseUp={handleMouseUp}
                      />
                    ))}
                  </div>

                  <div className="mt-4 text-sm text-gray-600">
                    <p>
                      💡 <strong>Tip:</strong> Drag across days to create a new task, or drag existing tasks to
                      reschedule them.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Task Modal */}
        <Dialog open={showTaskModal} onOpenChange={setShowTaskModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingTask ? "Edit Task" : "Create New Task"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="taskName">Task Name</Label>
                <Input
                  id="taskName"
                  value={newTaskName}
                  onChange={(e) => setNewTaskName(e.target.value)}
                  placeholder="Enter task name..."
                />
              </div>
              <div>
                <Label htmlFor="taskCategory">Category</Label>
                <Select value={newTaskCategory} onValueChange={(value: TaskCategory) => setNewTaskCategory(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="To Do">To Do</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Review">Review</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {dragSelection.startDate && dragSelection.endDate && (
                <div className="text-sm text-gray-600">
                  <p>
                    <strong>Duration:</strong> {format(dragSelection.startDate, "MMM d")} -{" "}
                    {format(dragSelection.endDate, "MMM d")}
                  </p>
                </div>
              )}
              <div className="flex gap-2 justify-end">
                {editingTask && (
                  <Button variant="destructive" onClick={handleDeleteTask}>
                    Delete
                  </Button>
                )}
                <Button variant="outline" onClick={() => setShowTaskModal(false)}>
                  Cancel
                </Button>
                <Button onClick={editingTask ? handleUpdateTask : handleCreateTask}>
                  {editingTask ? "Update" : "Create"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Drag Overlay */}
        <DragOverlay>
          {draggedTask && (
            <div className={`${CATEGORY_COLORS[draggedTask.category]} text-white text-xs p-1 rounded opacity-80`}>
              {draggedTask.name}
            </div>
          )}
        </DragOverlay>
      </div>
    </DndContext>
  )
}

