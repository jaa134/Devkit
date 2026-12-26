<script setup lang="ts">
  import { diffLines } from "diff";
  import { Check } from "@lucide/vue";
  import { sortedJsonForDiff } from "~~/lib/code";
  import { message } from "~~/lib/browser";

  const ignoreKeyOrder = usePreference("diff-ignore-key-order", false);
  const original = ref('{\n  "theme": "dark",\n  "layout": { "gap": 12, "columns": 3 }\n}');
  const modified = ref('{\n  "layout": { "columns": 3, "gap": 12 },\n  "theme": "dark"\n}');
  const accept = "text/*,.json,.html,.js,.ts,.css,.jsx,.tsx,.md";

  function prepare(source: string): { text?: string; problem?: string } {
    if (!ignoreKeyOrder.value) return { text: source };
    if (!source.trim()) return {};

    try {
      return { text: sortedJsonForDiff(source) };
    } catch (error) {
      return { problem: message(error) };
    }
  }

  const left = computed(() => prepare(original.value));
  const right = computed(() => prepare(modified.value));

  const changes = computed(() => {
    const a = left.value.text;
    const b = right.value.text;
    if (a === undefined || b === undefined) return;
    return diffLines(a, b, { timeout: 500 });
  });

  useIncoming(async (files) => {
    original.value = await files[0]!.text();
  });
</script>

<template>
  <div class="stack">
    <div class="row">
      <label class="inline">
        <input
          v-model="ignoreKeyOrder"
          type="checkbox"
        />
        Ignore JSON key order
      </label>
      <span
        v-if="ignoreKeyOrder"
        class="note"
        >Array order still matters.</span
      >
    </div>
    <div class="twin">
      <EditorBox
        v-model="original"
        title="Original"
        :accept="accept"
        :json="ignoreKeyOrder"
        :problem="left.problem"
      />
      <EditorBox
        v-model="modified"
        title="Modified"
        :accept="accept"
        :json="ignoreKeyOrder"
        :problem="right.problem"
      />
    </div>
    <template v-if="!left.problem && !right.problem">
      <p
        v-if="left.text === undefined || right.text === undefined"
        class="note"
        role="status"
      >
        Enter JSON in both editors to compare.
      </p>
      <p
        v-else-if="left.text === right.text"
        class="row pass"
        role="status"
      >
        <Check
          :size="16"
          aria-hidden="true"
        />No differences
      </p>
      <template v-else-if="changes">
        <strong>Changes</strong>
        <pre
          class="code-block diff"
        ><span v-for="(part,i) in changes" :key="i" :class="{added:part.added,removed:part.removed}">{{part.value}}</span></pre>
      </template>
      <p
        v-else
        class="error"
        role="alert"
      >
        Comparison took too long. Try shorter snippets.
      </p>
    </template>
  </div>
</template>

<style scoped>
  .twin :deep(.editor textarea) {
    min-height: clamp(164px, 27vh, 320px);
  }
  .pass,
  .added {
    color: var(--good);
  }
  .added {
    background: #0d67484b;
  }
  .removed {
    background: #90233a61;
    color: var(--bad);
    text-decoration: line-through;
  }
  .diff span {
    display: block;
  }
</style>
