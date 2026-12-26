<script setup lang="ts">
  import { X, Trash2, Pencil, Undo2, ArrowRight } from "@lucide/vue";

  const { snippets, transfers, storage } = useWorkspace();
  const { items, historyEnabled, error } = storage;

  const { dialog, title, body, history, store, search, editing, draft, removed, remove, undoRemove } = snippets;

  const { routeText } = transfers;

  const nameInput = ref<HTMLInputElement>();

  const results = computed(() => {
    const q = search.value.trim().toLowerCase();

    return items.value.filter(
      (item) => !q || item.title.toLowerCase().includes(q) || item.body.toLowerCase().includes(q),
    );
  });

  watch(editing, (item) => {
    if (item) nextTick(() => nameInput.value?.focus());
  });
</script>

<template>
  <dialog
    ref="dialog"
    class="workspace-dialog"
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
        v-if="items.length || removed"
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
          v-if="items.length"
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
            v-model="historyEnabled"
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
  .row input[type="checkbox"] {
    accent-color: var(--accent);
    height: 16px;
    width: 16px;
  }
</style>
