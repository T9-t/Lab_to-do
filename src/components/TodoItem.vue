<template>
  <li
    class="flex items-start justify-between gap-task-gap p-3 border border-border bg-card rounded-btn transition-all"
    :class="{ 'opacity-65': task.done }"
  >
    <div class="flex items-start gap-2.5 flex-1 min-w-0">
      <input
        :id="`cb-${task.id}`"
        ref="checkboxRef"
        type="checkbox"
        :checked="task.done"
        class="mt-1 w-4 h-4 rounded border-border bg-bg text-done accent-done cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        :aria-labelledby="`cb-${task.id} title-${task.id}`"
        @change="$emit('toggle', task.id)"
      />

      <div class="flex flex-col gap-1.5 flex-1 min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <span
            :id="`title-${task.id}`"
            class="text-task-item text-text font-medium break-words select-none"
            :class="{ 'line-through text-muted': task.done }"
          >
            <span v-if="task.done" class="sr-only">(выполнено) </span>
            {{ task.title }}
          </span>

          <span
            class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border"
            :class="priorityBadgeClass"
          >
            Приоритет: {{ PRIORITY_LABELS[task.priority] }} ({{
              task.priority
            }})
          </span>
        </div>

        <div
          v-if="task.startDate || task.dueDate || task.tags.length > 0"
          class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted"
        >
          <span v-if="task.startDate">
            Начало: {{ formatDateTime(task.startDate) }}
          </span>
          <span
            v-if="task.dueDate"
            :class="{
              'text-red-600 font-medium': !task.done && isOverdue(task.dueDate)
            }"
          >
            Дедлайн: {{ formatDateTime(task.dueDate) }}
          </span>

          <div v-if="task.tags.length > 0" class="flex flex-wrap gap-1">
            <span
              v-for="tag in task.tags"
              :key="tag"
              class="px-1.5 py-0.5 rounded bg-gray-100 text-text border border-border"
            >
              #{{ tag }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="flex items-center gap-modal-field-gap shrink-0">
      <button
        type="button"
        class="w-icon-btn h-icon-btn inline-flex items-center justify-center border border-border bg-card text-text rounded-icon-btn cursor-pointer transition-all hover:brightness-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        :aria-label="`Редактировать задачу: ${task.title}`"
        @click="$emit('edit', task)"
      >
        <span aria-hidden="true">&#9998;</span>
      </button>

      <button
        type="button"
        class="w-icon-btn h-icon-btn inline-flex items-center justify-center border border-border bg-card text-text rounded-icon-btn cursor-pointer transition-all hover:brightness-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        :aria-label="`Удалить задачу: ${task.title}`"
        @click="$emit('delete', task.id)"
      >
        <span aria-hidden="true">&#128465;</span>
      </button>
    </div>
  </li>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { PRIORITY_LABELS, type TodoItem } from '../domain/todo'

const props = defineProps<{
  task: TodoItem
}>()

defineEmits<{
  toggle: [id: TodoItem['id']]
  edit: [task: TodoItem]
  delete: [id: TodoItem['id']]
}>()

const checkboxRef = ref<HTMLInputElement | null>(null)

const priorityBadgeClass = computed(() => {
  switch (props.task.priority) {
    case 3:
      return 'bg-red-50 text-red-700 border-red-200'
    case 2:
      return 'bg-amber-50 text-amber-800 border-amber-200'
    case 1:
      return 'bg-blue-50 text-blue-700 border-blue-200'
    case 0:
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200'
  }
})

function formatDateTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

function isOverdue(dueDate: string): boolean {
  const time = Date.parse(dueDate)
  return !Number.isNaN(time) && time < Date.now()
}

function focusCheckbox() {
  checkboxRef.value?.focus()
}

defineExpose({
  focusCheckbox
})
</script>
