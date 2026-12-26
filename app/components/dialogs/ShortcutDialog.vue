<script setup lang="ts">
  import { X } from "@lucide/vue";
  import { tools, toolById, type ToolId } from "~~/lib/catalog";

  const { shortcut, dialog } = useLibrary();
  const { saved } = useWorkspace().snippets;
  const sortedTools = [...tools].sort((a, b) => a.title.localeCompare(b.title, "en"));
  const combo = ref("P");
  const destination = ref<ToolId>("pretty");
  const choices = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  const shortcuts = computed(() => [
    [shortcut.value, "Focus search"],
    ["Ctrl / ⌘ Shift P", "Workspace commands"],
    ["/", "Search outside an editor"],
    ["↑ ↓", "Move through results"],
    ["Enter", "Open selected result"],
    ["Esc", "Clear search, close split view, or go back"],
    ["?", "Show shortcuts"],
  ]);
</script>

<template>
  <dialog
    ref="dialog"
    aria-label="Keyboard shortcuts"
    @click.self="dialog?.close()"
  >
    <div class="dialog-body">
      <div class="section-head">
        <h2>Keyboard shortcuts</h2>
        <button
          class="icon-button"
          aria-label="Close"
          @click="dialog?.close()"
        >
          <X :size="18" />
        </button>
      </div>
      <div
        v-for="[key, desc] in shortcuts"
        :key="key"
        class="shortcut"
      >
        {{ desc }}<kbd>{{ key }}</kbd>
      </div>
      <div class="preferences stack">
        <strong>Custom shortcuts</strong>
        <div class="fields">
          <label
            >Alt + Shift +<select v-model="combo">
              <option
                v-for="ch in choices"
                :key="ch"
              >
                {{ ch }}
              </option>
            </select></label
          >
          <label
            >Open tool<select v-model="destination">
              <option
                v-for="t in sortedTools"
                :key="t.id"
                :value="t.id"
              >
                {{ t.title }}
              </option>
            </select></label
          >
        </div>
        <button
          class="btn"
          @click="saved.bindings[combo] = destination"
        >
          Assign shortcut
        </button>
        <div
          v-for="(id, key) in saved.bindings"
          :key="key"
          class="row apart"
        >
          <small>Alt + Shift + {{ key }} · {{ toolById(id)?.title }}</small
          ><button
            class="btn"
            @click="delete saved.bindings[key]"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  </dialog>
</template>
