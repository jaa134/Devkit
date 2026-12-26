<script setup lang="ts">
  import { jsonIssue } from "~~/lib/code/jsonIssue";
  import { message } from "~~/lib/shared/files";

  const model = defineModel<string>({ required: true });

  const props = defineProps<{
    title?: string;
    accept?: string;
    placeholder?: string;
    problem?: string;
    json?: boolean;
  }>();

  const emit = defineEmits<{ opened: [file: File] }>();
  const locked = useEditorState(model, props.title || "Input");
  const { numbers, wrap } = useWorkspace().editors;
  const cleared = ref("");

  const editor = ref<HTMLTextAreaElement>();
  const issue = computed(() => (props.problem && props.json ? jsonIssue(model.value) : undefined));

  function locate() {
    const area = editor.value;
    if (!area || !issue.value) return;
    const { offset } = issue.value;
    area.focus();
    area.setSelectionRange(offset, offset + 1);
    area.scrollIntoView({ block: "nearest" });
  }

  function clear() {
    error.value = "";

    if (model.value) {
      cleared.value = model.value;
      model.value = "";
    } else if (cleared.value) {
      model.value = cleared.value;
      cleared.value = "";
    }

    editor.value?.focus();
  }

  watch(model, (value) => {
    if (value) cleared.value = "";
  });

  const error = ref("");

  async function load(file: File) {
    error.value = "";

    try {
      model.value = await file.text();
      emit("opened", file);
    } catch (e) {
      error.value = message(e);
    }
  }
</script>

<template>
  <div class="stack editor">
    <div class="row apart">
      <strong>{{ title || "Input" }}</strong>
      <div class="row">
        <FileDrop
          v-if="accept && !locked"
          compact
          :accept="accept"
          title="Open"
          @file="load"
        /><button
          v-if="!locked"
          class="btn"
          :disabled="!model && !cleared"
          @click="clear"
        >
          {{ !model && cleared ? "Undo clear" : "Clear" }}
        </button>
        <span
          v-else
          class="tag"
          >Live link</span
        >
      </div>
    </div>
    <p
      v-if="error"
      class="error"
    >
      {{ error }}
    </p>
    <div
      v-if="problem"
      class="problem"
      role="alert"
    >
      <button
        v-if="issue"
        type="button"
        class="location"
        title="Go to JSON error"
        @click="locate"
      >
        Line {{ issue.line }}, column {{ issue.column }}
      </button>
      {{ issue?.message || problem }}
    </div>
    <div
      class="edit-surface"
      :class="{ numbered: numbers }"
    >
      <LineGutter
        v-if="numbers"
        :area="editor"
        :text="model"
      />
      <textarea
        ref="editor"
        v-model="model"
        :readonly="locked"
        :wrap="wrap ? 'soft' : 'off'"
        :aria-invalid="problem ? 'true' : undefined"
        :aria-label="title || 'Input'"
        spellcheck="false"
        :placeholder="placeholder || 'Paste or type here…'"
      />
    </div>
  </div>
</template>

<style scoped>
  .problem {
    color: var(--bad);
    font-size: 13px;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }
  .location {
    display: inline;
    color: inherit;
    font-weight: 650;
    text-decoration: underline;
    text-underline-offset: 2px;
    margin-right: 6px;
  }
</style>
