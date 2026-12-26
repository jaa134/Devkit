<script setup lang="ts">
  import { X, Trash2, Pencil, Undo2, ArrowRight, PanelRight } from "@lucide/vue";

  const {
    saved,
    dialog,
    title,
    body,
    history,
    store,
    error,
    choices,
    receive,
    drag,
    pending,
    search,
    editing,
    draft,
    removed,
    remove,
    undoRemove,
    routeText,
    primary,
    partner,
    alongside,
  } = useWorkspace();

  const choose = ref<HTMLDialogElement>();
  const nameInput = ref<HTMLInputElement>();

  const results = computed(() => {
    const q = search.value.trim().toLowerCase();

    return saved.value.items.filter(
      (item) => !q || item.title.toLowerCase().includes(q) || item.body.toLowerCase().includes(q),
    );
  });

  watch(pending, (p) => {
    if (p) choose.value?.showModal();
    else choose.value?.close();
  });

  watch(editing, (item) => {
    if (item) nextTick(() => nameInput.value?.focus());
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
  <dialog
    ref="dialog"
    aria-label="Saved workspace"
    @click.self="dialog?.close()"
    @close="
      search = '';
      removed = undefined;
    "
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
      <form
        class="preferences stack"
        @submit.prevent="store"
      >
        <input
          ref="nameInput"
          v-model="title"
          aria-label="Snippet name"
          placeholder="Name"
        />
        <textarea
          v-model="body"
          aria-label="Snippet content"
          placeholder="Paste code, notes, or a palette"
          spellcheck="false"
        />
        <div class="row">
          <button
            class="btn primary"
            type="submit"
            :disabled="!title.trim() || !body"
          >
            {{ editing ? "Save changes" : "Save to this browser" }}
          </button>
          <button
            v-if="editing"
            type="button"
            class="btn"
            @click="draft()"
          >
            Cancel
          </button>
        </div>
        <p
          v-if="error"
          class="error"
          role="alert"
        >
          {{ error }}
        </p>
      </form>
      <div
        v-if="saved.items.length || removed"
        class="preferences stack"
      >
        <div
          v-if="removed"
          class="row apart"
        >
          <span role="status">Snippet deleted</span>
          <button
            class="btn"
            @click="undoRemove"
          >
            <Undo2 :size="14" />Undo
          </button>
        </div>
        <input
          v-if="saved.items.length"
          v-model="search"
          type="search"
          aria-label="Search saved snippets"
          placeholder="Search names and contents"
        />
        <p
          v-if="search && !results.length"
          class="note"
        >
          No matching snippets.
        </p>
        <div
          v-for="(item, i) in results"
          :key="i"
          class="snippet stack"
        >
          <div class="row apart">
            <strong>{{ item.title }}</strong>
            <div class="row">
              <button
                class="btn"
                @click="routeText(item.body, item.file || item.title)"
              >
                Open with<ArrowRight :size="14" />
              </button>
              <CopyButton :text="item.body" />
              <button
                class="icon-button"
                :aria-label="'Edit ' + item.title"
                title="Edit"
                @click="draft(item)"
              >
                <Pencil :size="15" />
              </button>
              <button
                class="icon-button"
                :aria-label="'Delete ' + item.title"
                title="Delete"
                @click="remove(item)"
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
          <code>{{ text.slice(0, 60) }}</code>
          <div class="row">
            <button
              class="btn"
              @click="routeText(text)"
            >
              Open with</button
            ><CopyButton :text="text" />
          </div>
        </div>
      </div>
      <OfflineControl />
    </div>
  </dialog>
</template>

<style scoped>
  dialog {
    width: min(590px, 96vw);
    max-height: 90dvh;
  }
  .dialog-body {
    padding: 18px;
    gap: 12px;
  }
  .preferences {
    padding: 13px;
    gap: 10px;
  }
  .dialog-body textarea {
    min-height: 84px;
  }
  .snippet .code-block {
    max-height: 108px;
  }
  .snippet + .snippet {
    border-top: 1px solid var(--line);
    padding-top: 10px;
  }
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
  .note,
  code,
  strong {
    overflow-wrap: anywhere;
  }
  .note {
    color: var(--quiet);
    font-size: 13px;
  }
</style>
