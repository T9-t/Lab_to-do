export type { TodoItem, TodoPriority, TodoDraft } from '../domain/todo'
export type { TodoTab } from '../domain/todoRules'

export interface TodoSavePayload {
  id: string | null
  title: string
  startDate?: string
  dueDate?: string
  priority: number
  tags: string[]
}
