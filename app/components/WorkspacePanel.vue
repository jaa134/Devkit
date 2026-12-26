<script setup lang="ts">
  import { X, Trash2 } from "@lucide/vue";

  const { saved, dialog, title, body, history, store, error, choices, send, drag, pending } = useWorkspace();
  const choose = ref<HTMLDialogElement>();

  watch(pending, (p) => {
    if (p.length) choose.value?.showModal();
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
    aria-label="Choose a tool"
    @cancel="pending = []"
    @click.self="pending = []"
  >
    <div class="dialog-body stack">
      <div class="row apart">
        <h2>Open with</h2>
        <button
          class="icon-button"
          aria-label="Close"
          @click="pending = []"
        >
          <X :size="18" />
        </button>
      </div>
      <p class="note">{{ pending.length > 1 ? pending.length + " files" : pending[0]?.name }}</p>
      <div class="fields">
        <button
          v-for="t in choices"
          :key="t.id"
          class="btn"
          @click="send(t.id, pending)"
        >
          <component
            :is="t.icon"
            :size="16"
          />{{ t.title }}
        </button>
      </div>
    </div>
  </dialog>
  <dialog
    ref="dialog"
    aria-label="Saved workspace"
    @click.self="dialog?.close()"
  >
    <div class="dialog-body stack">
      <div class="row apart">
        <h2>Saved snippets & palettes</h2>
        <button
          class="icon-button"
          aria-label="Close"
          @click="dialog?.close()"
        >
          <X :size="18" />
        </button>
      </div>
      <div class="preferences stack">
        <input
          v-model="title"
          aria-label="Snippet name"
          placeholder="Name"
        />
        <textarea
          v-model="body"
          aria-label="Snippet content"
          placeholder="Paste code, notes, or a palette"
        />
        <button
          class="btn primary"
          :disabled="!title.trim() || !body"
          @click="store"
        >
          Save to this browser
        </button>
        <p
          v-if="error"
          class="error"
        >
          {{ error }}
        </p>
        <div
          v-for="(item, i) in saved.items"
          :key="i"
          class="stack"
        >
          <div class="row apart">
            <strong>{{ item.title }}</strong>
            <div class="row">
              <CopyButton :text="item.body" /><button
                class="icon-button"
                :aria-label="'Delete ' + item.title"
                @click="saved.items.splice(i, 1)"
              >
                <Trash2 :size="16" />
              </button>
            </div>
          </div>
          <pre class="code-block">{{ item.body }}</pre>
        </div>
      </div>
      <div class="preferences stack">
        <label class="inline"
          ><input
            v-model="saved.history"
            type="checkbox"
          />Keep a copy history for this tab</label
        >
        <p class="note">
          Includes the last 20 items copied with Devkit up to 100,000 characters each. Switching this off or reloading
          clears the list.
        </p>
        <button
          v-if="history.length"
          class="btn"
          @click="history = []"
        >
          Clear history
        </button>
        <div
          v-for="(text, i) in history"
          :key="i"
          class="row apart"
        >
          <code>{{ text.slice(0, 60) }}</code><CopyButton :text="text" />
        </div>
      </div>
      <OfflineControl />
    </div>
  </dialog>
</template>

<style scoped>
  dialog {
    width: min(580px, 96vw);
  }
  textarea {
    min-height: 100px !important;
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
  .note,
  code,
  strong {
    overflow-wrap: anywhere;
  }
</style>
