<template>
  <div>
    <header
      class="flex items-center justify-between flex-wrap gap-header-gap p-header-pad border-b border-border bg-bg"
    >
      <nav
        aria-label="Представления списка задач"
        class="flex flex-wrap gap-1.5"
        role="tablist"
      >
        <button
          v-for="tab in TABS"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="todoStore.activeTab === tab.id"
          class="px-3 py-1.5 rounded-btn text-sm font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          :class="
            todoStore.activeTab === tab.id
              ? 'bg-primary text-text-white border-primary'
              : 'bg-card text-text border-border hover:brightness-[0.97]'
          "
          @click="todoStore.activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </nav>

      <button
        ref="addButtonRef"
        type="button"
        class="bg-primary text-text-white border-none py-btn-py px-btn-px rounded-btn cursor-pointer transition-all hover:brightness-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        @click="openAddModal"
      >
        Добавить задачу
      </button>
    </header>

    <main class="max-w-container-max-w mx-auto my-container-my px-container-px">
      <div
        v-if="todoStore.activeTab === 'search'"
        class="flex flex-col mobile:flex-row items-stretch mobile:items-center gap-3 mb-4"
      >
        <SearchBar v-model="todoStore.searchQuery" />

        <div class="flex items-center gap-2 shrink-0">
          <label for="tag-filter-select" class="text-sm font-medium text-text">
            Метка:
          </label>
          <select
            id="tag-filter-select"
            v-model="todoStore.selectedTag"
            class="py-search-py px-3 rounded-search-input border border-border bg-card text-text text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <option value="">Все метки</option>
            <option
              v-for="tag in todoStore.availableTags"
              :key="tag"
              :value="tag"
            >
              #{{ tag }}
            </option>
          </select>
        </div>
      </div>

      <div
        v-if="todoStore.activeTab === 'today'"
        class="flex items-center gap-2 mb-4"
      >
        <input
          id="show-completed-today"
          v-model="todoStore.showCompletedInToday"
          type="checkbox"
          class="w-4 h-4 rounded border-border accent-primary cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        />
        <label
          for="show-completed-today"
          class="text-sm font-medium text-text cursor-pointer select-none"
        >
          Показать выполненные
        </label>
      </div>

      <div
        v-if="todoStore.activeTab === 'upcoming'"
        class="flex items-center gap-2 mb-4"
      >
        <input
          id="show-completed-upcoming"
          v-model="todoStore.showCompletedInUpcoming"
          type="checkbox"
          class="w-4 h-4 rounded border-border accent-primary cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        />
        <label
          for="show-completed-upcoming"
          class="text-sm font-medium text-text cursor-pointer select-none"
        >
          Показать выполненные
        </label>
      </div>

      <TodoList
        ref="todoListRef"
        :tasks="todoStore.filteredTasks"
        :heading="currentTabInfo.label"
        :empty-message="currentTabInfo.emptyText"
        @toggle-task="handleToggleTask"
        @edit-task="openEditModal"
        @delete-task="handleDeleteTask"
      />
    </main>

    <AddTodoModal
      :is-open="isModalOpen"
      :editing-task="selectedTask"
      :external-error="modalError"
      @close="closeModal"
      @save="saveTask"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { useTodoStore } from '../stores/todo'
import type { TodoItem, TodoSavePayload, TodoTab } from '../types/todo'
import SearchBar from '../components/SearchBar.vue'
import TodoList from '../components/TodoList.vue'
import AddTodoModal from '../components/AddTodoModal.vue'

interface TabMeta {
  id: TodoTab
  label: string
  emptyText: string
}

const TABS: TabMeta[] = [
  {
    id: 'search',
    label: 'Поиск',
    emptyText: 'Активных задач по заданным фильтрам не найдено'
  },
  {
    id: 'all',
    label: 'Все',
    emptyText: 'У вас пока нет ни одной задачи'
  },
  {
    id: 'today',
    label: 'На сегодня',
    emptyText: 'На сегодня задач с дедлайном нет'
  },
  {
    id: 'upcoming',
    label: 'Грядущие',
    emptyText: 'На текущую неделю задач с дедлайном нет'
  },
  {
    id: 'completed',
    label: 'Выполненные',
    emptyText: 'Выполненных задач пока нет'
  }
]

const todoStore = useTodoStore()

const isModalOpen = ref(false)
const selectedTask = ref<TodoItem | null>(null)
const modalError = ref('')

const addButtonRef = ref<HTMLButtonElement | null>(null)
const todoListRef = ref<InstanceType<typeof TodoList> | null>(null)

const currentTabInfo = computed<TabMeta>(() => {
  return TABS.find((t) => t.id === todoStore.activeTab) ?? TABS[0]
})

function openAddModal() {
  selectedTask.value = null
  modalError.value = ''
  isModalOpen.value = true
}

function openEditModal(task: TodoItem) {
  selectedTask.value = task
  modalError.value = ''
  isModalOpen.value = true
}

async function closeModal() {
  isModalOpen.value = false
  selectedTask.value = null
  modalError.value = ''

  await nextTick()
  addButtonRef.value?.focus()
}

function saveTask(payload: TodoSavePayload) {
  modalError.value = ''
  const draft = {
    title: payload.title,
    startDate: payload.startDate,
    dueDate: payload.dueDate,
    priority: payload.priority,
    tags: payload.tags
  }

  const result = payload.id
    ? todoStore.editTask(payload.id, draft)
    : todoStore.addTask(draft)

  if (!result.ok) {
    modalError.value = result.error
    return
  }

  closeModal()
}

function handleToggleTask(id: TodoItem['id']) {
  todoStore.toggleTask(id)
}

async function handleDeleteTask(id: TodoItem['id']) {
  const currentIdx = todoStore.filteredTasks.findIndex((t) => t.id === id)
  todoStore.deleteTask(id)

  await nextTick()
  const remainingCount = todoStore.filteredTasks.length

  if (remainingCount > 0) {
    const nextTargetIdx = Math.min(currentIdx, remainingCount - 1)
    todoListRef.value?.focusItemAt(nextTargetIdx)
  } else {
    addButtonRef.value?.focus()
  }
}
</script>
