<script setup lang="ts">
  import { X, PanelRight } from "@lucide/vue";

  const { drag, primary, partner, transfers } = useWorkspace();
  const { choices, receive, pending, alongside } = transfers;
  const choose = ref<HTMLDialogElement>();

  watch(pending, (p) => {
    if (p) choose.value?.showModal();
    else choose.value?.close();
  });
</script>

<template>
  <div
    v-if="drag"
    class="drop-over"
  >
    Drop files to choose a tool
  </div>
  <dialog
    ref="choose"
    class="workspace-dialog"
    aria-label="Choose a tool"
    @cancel="pending = undefined"
    @click.self="pending = undefined"
  >
    <div
      v-if="pending"
      class="dialog-body stack"
    >
      <div class="row apart">
        <h2>Open with</h2>
        <button
          class="icon-button"
          aria-label="Close"
          @click="pending = undefined"
        >
          <X :size="18" />
        </button>
      </div>
      <p class="note">{{ pending.files.length > 1 ? pending.files.length + " files" : pending.files[0]?.name }}</p>
      <template v-if="choices.length">
        <label
          v-if="primary"
          class="row"
          ><input
            v-model="alongside"
            type="checkbox"
          />Open in split view</label
        >
        <p
          v-if="primary && partner"
          class="note"
        >
          {{
            alongside
              ? "Choosing a new tool replaces the second panel."
              : "Choosing a new tool replaces this workspace."
          }}
          An open tool receives the new input in place.
        </p>
        <div class="choices">
          <button
            v-for="t in choices"
            :key="t.id"
            class="btn"
            @click="receive(t.id)"
          >
            <component
              :is="t.icon"
              :size="16"
            />{{ t.title }}
            <PanelRight
              v-if="t.id === partner || t.id === primary"
              :size="14"
              aria-label="Already open"
            />
          </button>
        </div>
      </template>
      <p
        v-else
        class="error"
      >
        Drop one file at a time, or choose several images to process together.
      </p>
    </div>
  </dialog>
</template>

<style scoped>
  .choices {
    display: grid;
    gap: 8px;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 216px), 1fr));
  }
  .choices button {
    justify-content: flex-start;
    text-align: left;
  }
  .choices svg {
    color: var(--accent);
    flex-shrink: 0;
  }
  .choices svg:not(:first-child) {
    margin-left: auto;
  }
  .row input[type="checkbox"] {
    accent-color: var(--accent);
    height: 16px;
    width: 16px;
  }
  .drop-over {
    position: fixed;
    inset: 8px;
    background: #11111af0;
    border: 2px dashed var(--accent);
    z-index: 99;
    pointer-events: none;
    display: grid;
    place-items: center;
    font-size: 20px;
  }
</style>
