<template>
  <dialog
    ref="dialogRef"
    class="backdrop:bg-black/50 fixed inset-0 m-auto w-[min(92vw,480px)] h-fit max-h-[90vh] overflow-y-auto p-modal-pad tablet:p-[calc(var(--spacing-modal-pad)+8px)] bg-surface border border-border rounded-btn"
    aria-labelledby="modal-heading"
    @cancel.prevent="closeModal"
  >
    <h3
      id="modal-heading"
      class="m-0 mb-3 text-modal-title text-model-text font-semibold"
    >
      {{ isEdit ? 'Редактировать задачу' : 'Добавить задачу' }}
    </h3>

    <form class="flex flex-col gap-3" @submit.prevent="handleSubmit">
      <div class="flex flex-col gap-1">
        <label for="modal-title-input" class="text-sm font-medium text-text">
          Название задачи *
        </label>
        <input
          id="modal-title-input"
          ref="inputRef"
          v-model="title"
          class="w-full py-search-py px-search-px rounded-search-input border border-border bg-card text-text placeholder-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          type="text"
          placeholder="Что нужно сделать?"
        />
      </div>

      <div>
        <button
          type="button"
          class="text-sm text-primary font-medium hover:underline cursor-pointer inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          :aria-expanded="isAdvancedOpen"
          aria-controls="modal-advanced-fields"
          @click="isAdvancedOpen = !isAdvancedOpen"
        >
          <span>{{
            isAdvancedOpen
              ? 'Скрыть дополнительные параметры'
              : 'Дополнительные параметры (даты, приоритет, метки)'
          }}</span>
        </button>
      </div>

      <div
        v-show="isAdvancedOpen"
        id="modal-advanced-fields"
        class="flex flex-col gap-3 pt-2 border-t border-border"
      >
        <div class="grid grid-cols-1 mobile:grid-cols-2 gap-3">
          <div class="flex flex-col gap-1">
            <label for="modal-start-date" class="text-sm font-medium text-text">
              Дата и время начала
            </label>
            <input
              id="modal-start-date"
              v-model="startDate"
              type="datetime-local"
              class="w-full py-2 px-2.5 rounded-search-input border border-border bg-card text-text text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            />
          </div>

          <div class="flex flex-col gap-1">
            <label for="modal-due-date" class="text-sm font-medium text-text">
              Дедлайн
            </label>
            <input
              id="modal-due-date"
              v-model="dueDate"
              type="datetime-local"
              class="w-full py-2 px-2.5 rounded-search-input border border-border bg-card text-text text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            />
          </div>
        </div>

        <div class="flex flex-col gap-1">
          <label for="modal-priority" class="text-sm font-medium text-text">
            Приоритет
          </label>
          <select
            id="modal-priority"
            v-model.number="priority"
            class="w-full py-2 px-2.5 rounded-search-input border border-border bg-card text-text text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <option :value="0">0 — {{ PRIORITY_LABELS[0] }}</option>
            <option :value="1">1 — {{ PRIORITY_LABELS[1] }}</option>
            <option :value="2">2 — {{ PRIORITY_LABELS[2] }}</option>
            <option :value="3">3 — {{ PRIORITY_LABELS[3] }}</option>
          </select>
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="modal-tag-input" class="text-sm font-medium text-text">
            Метки
          </label>
          <div class="flex gap-2">
            <input
              id="modal-tag-input"
              v-model="tagInput"
              type="text"
              placeholder="Например: учёба, работа"
              class="flex-1 py-2 px-2.5 rounded-search-input border border-border bg-card text-text text-sm placeholder-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              @keydown.enter.prevent="addTagFromInput"
            />
            <button
              type="button"
              class="py-2 px-3 rounded-btn border border-border bg-card text-text text-sm font-medium hover:brightness-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              @click="addTagFromInput"
            >
              Добавить
            </button>
          </div>

          <div v-if="tags.length > 0" class="flex flex-wrap gap-1.5 mt-1">
            <span
              v-for="tag in tags"
              :key="tag"
              class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-primary border border-blue-200"
            >
              <span>#{{ tag }}</span>
              <button
                type="button"
                class="hover:text-red-600 cursor-pointer px-0.5 focus-visible:outline-2"
                :aria-label="`Удалить метку ${tag}`"
                @click="removeTag(tag)"
              >
                ×
              </button>
            </span>
          </div>
        </div>
      </div>

      <p
        v-if="formError"
        class="text-red-600 text-sm font-medium m-0"
        role="alert"
      >
        {{ formError }}
      </p>

      <div class="flex justify-end gap-modal-actions-gap mt-2">
        <button
          type="submit"
          class="py-btn-py px-btn-px rounded-btn bg-primary text-text-white font-medium hover:brightness-[0.97] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Сохранить
        </button>
        <button
          type="button"
          class="py-btn-py px-btn-px rounded-btn border border-border text-text font-medium hover:brightness-[0.97] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          @click="closeModal"
        >
          Отмена
        </button>
      </div>
    </form>
  </dialog>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import {
  PRIORITY_LABELS,
  normalizeTags,
  validateTodoDraft,
  type TodoItem
} from '../domain/todo'
import type { TodoSavePayload } from '../types/todo'

const props = defineProps<{
  isOpen: boolean
  editingTask: TodoItem | null
  externalError?: string
}>()

const emit = defineEmits<{
  close: []
  save: [payload: TodoSavePayload]
}>()

const title = ref('')
const startDate = ref('')
const dueDate = ref('')
const priority = ref<number>(0)
const tags = ref<string[]>([])
const tagInput = ref('')
const isAdvancedOpen = ref(false)
const isEdit = ref(false)
const formError = ref('')

const dialogRef = ref<HTMLDialogElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)

function toDatetimeLocalValue(isoOrLocal?: string): string {
  if (!isoOrLocal) return ''
  const date = new Date(isoOrLocal)
  if (Number.isNaN(date.getTime())) return ''

  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

watch(
  () => props.externalError,
  (err) => {
    if (err) {
      formError.value = err
    }
  }
)

watch(
  () => props.isOpen,
  async (newVal) => {
    if (newVal) {
      formError.value = ''
      tagInput.value = ''

      if (props.editingTask) {
        title.value = props.editingTask.title
        startDate.value = toDatetimeLocalValue(props.editingTask.startDate)
        dueDate.value = toDatetimeLocalValue(props.editingTask.dueDate)
        priority.value = props.editingTask.priority
        tags.value = [...props.editingTask.tags]
        isEdit.value = true
        isAdvancedOpen.value = Boolean(
          props.editingTask.startDate ||
          props.editingTask.dueDate ||
          props.editingTask.priority > 0 ||
          props.editingTask.tags.length > 0
        )
      } else {
        title.value = ''
        startDate.value = ''
        dueDate.value = ''
        priority.value = 0
        tags.value = []
        isEdit.value = false
        isAdvancedOpen.value = false
      }

      await nextTick()
      dialogRef.value?.showModal()
      inputRef.value?.focus()
    } else {
      dialogRef.value?.close()
    }
  }
)

function addTagFromInput() {
  const parts = tagInput.value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  if (parts.length > 0) {
    tags.value = normalizeTags([...tags.value, ...parts])
  }
  tagInput.value = ''
}

function removeTag(tagToRemove: string) {
  tags.value = tags.value.filter((t) => t !== tagToRemove)
}

function closeModal() {
  emit('close')
}

function handleSubmit() {
  formError.value = ''
  if (tagInput.value.trim()) {
    addTagFromInput()
  }

  const draft = {
    title: title.value,
    startDate: startDate.value || undefined,
    dueDate: dueDate.value || undefined,
    priority: priority.value,
    tags: tags.value
  }

  const validation = validateTodoDraft(draft)
  if (!validation.ok) {
    formError.value = validation.error
    return
  }

  emit('save', {
    id: props.editingTask?.id || null,
    title: validation.value.title,
    startDate: validation.value.startDate,
    dueDate: validation.value.dueDate,
    priority: validation.value.priority,
    tags: validation.value.tags
  })
}
</script>
