import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { useUserStore } from './user'
import { todoService } from '../setup/todo'
import { extractUserTags, filterTodos, type TodoTab } from '../domain/todoRules'
import type { TodoDraft, TodoItem } from '../domain/todo'

export const useTodoStore = defineStore('todo', () => {
  const userStore = useUserStore()

  const userTasks = ref<TodoItem[]>([])
  const activeTab = ref<TodoTab>('search')
  const searchQuery = ref('')
  const selectedTag = ref('')
  const showCompletedInToday = ref(false)
  const showCompletedInUpcoming = ref(false)

  function syncTasksFromService() {
    const userId = userStore.currentUser?.id
    if (!userId) {
      userTasks.value = []
      return
    }
    userTasks.value = todoService.loadUserTasks(userId)
  }

  watch(
    () => userStore.currentUser?.id,
    () => {
      syncTasksFromService()
      selectedTag.value = ''
    },
    { immediate: true }
  )

  const availableTags = computed<string[]>(() =>
    extractUserTags(userTasks.value)
  )

  watch(availableTags, (tags) => {
    if (
      selectedTag.value &&
      !tags.some((t) => t.toLowerCase() === selectedTag.value.toLowerCase())
    ) {
      selectedTag.value = ''
    }
  })

  const filteredTasks = computed<TodoItem[]>(() => {
    const showCompleted =
      activeTab.value === 'today'
        ? showCompletedInToday.value
        : activeTab.value === 'upcoming'
          ? showCompletedInUpcoming.value
          : false

    return filterTodos(userTasks.value, {
      tab: activeTab.value,
      now: new Date(),
      searchQuery: searchQuery.value,
      selectedTag: selectedTag.value,
      showCompletedInDateTabs: showCompleted
    })
  })

  function addTask(draft: TodoDraft) {
    const userId = userStore.currentUser?.id
    if (!userId) {
      return { ok: false as const, error: 'Пользователь не авторизован' }
    }
    const result = todoService.createTask(userId, draft)
    if (result.ok) {
      userTasks.value = result.data
    }
    return result
  }

  function editTask(id: string, draft: TodoDraft) {
    const userId = userStore.currentUser?.id
    if (!userId) {
      return { ok: false as const, error: 'Пользователь не авторизован' }
    }
    const result = todoService.updateTask(userId, id, draft)
    if (result.ok) {
      userTasks.value = result.data
    }
    return result
  }

  function toggleTask(id: string) {
    const userId = userStore.currentUser?.id
    if (!userId) return
    const result = todoService.toggleTask(userId, id)
    if (result.ok) {
      userTasks.value = result.data
    }
  }

  function deleteTask(id: string) {
    const userId = userStore.currentUser?.id
    if (!userId) return
    const result = todoService.deleteTask(userId, id)
    if (result.ok) {
      userTasks.value = result.data
    }
  }

  return {
    userTasks,
    activeTab,
    searchQuery,
    selectedTag,
    showCompletedInToday,
    showCompletedInUpcoming,
    availableTags,
    filteredTasks,
    syncTasksFromService,
    addTask,
    editTask,
    toggleTask,
    deleteTask
  }
})
