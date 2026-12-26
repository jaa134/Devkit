<script setup lang="ts">
  defineProps<{ text: string; title?: string; file?: string; small?: boolean; inline?: boolean }>();
  const { wrap, numbers } = useWorkspace().editors;
  const area = ref<HTMLTextAreaElement>();
</script>

<template>
  <div
    v-if="inline"
    class="single-result"
  >
    <div class="output inline-value">
      <strong>{{ title }}</strong>
      <pre>{{ text || "—" }}</pre>
      <OutputActions
        :text="text"
        :title="title"
      />
    </div>
  </div>
  <div
    v-else
    class="stack output"
  >
    <div class="row apart">
      <strong>{{ title || "Output" }}</strong>
      <OutputActions
        :title="title"
        :text="text"
        :file="file"
      />
    </div>
    <pre
      v-if="small"
      tabindex="0"
      :aria-label="title || 'Output'"
      class="code-block"
      >{{ text || "—" }}</pre>
    <div
      v-else
      class="edit-surface"
      :class="{ numbered: numbers }"
    >
      <LineGutter
        v-if="numbers"
        :area="area"
        :text="text"
      />
      <textarea
        ref="area"
        :wrap="wrap ? 'soft' : 'off'"
        :value="text"
        :aria-label="title || 'Output'"
        readonly
        spellcheck="false"
        placeholder="Results appear here."
      />
    </div>
  </div>
</template>

<style scoped>
  .single-result {
    container-type: inline-size;
  }
  .inline-value {
    display: grid;
    grid-template-columns: minmax(65px, 0.3fr) minmax(0, 1fr) auto;
    grid-template-rows: auto;
    align-items: center;
    border: 1px solid var(--line);
    border-radius: 8px;
    background: var(--bg);
    padding: 8px 10px;
  }
  .inline-value pre {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    margin: 0;
    font: 13px/1.45 var(--mono);
  }
  @container (max-width: 420px) {
    .inline-value {
      grid-template-columns: 1fr auto;
    }
    .inline-value pre {
      grid-row: 2;
      grid-column: 1/-1;
    }
  }
</style>
