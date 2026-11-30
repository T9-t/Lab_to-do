import type { TodoItem } from '../domain/todo'

export interface TodoRepository {
  getUserTasks(userId: string): TodoItem[]
  saveUserTasks(userId: string, tasks: TodoItem[]): void
}
