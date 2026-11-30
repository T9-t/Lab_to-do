import { createTodoService } from '../application/todoService'
import { createLocalStorageTodoRepository } from '../infrastructure/localStorageTodoRepository'

const todoRepository = createLocalStorageTodoRepository()

export const todoService = createTodoService(todoRepository)
