<script setup lang="ts">
  const input = useTextInput("color: #753eff;\nbackground: #fefefe;");
  const error = ref("");
  const result = ref("");
  const pattern = ref("#[a-f0-9]{6}");
  const flags = ref("gi");
  const count = ref(0);
  const busy = ref(false);

  watch(
    [input, pattern, flags],
    (_, __, cleanup) => {
      error.value = "";
      result.value = "";
      count.value = 0;
      busy.value = false;
      if (!input.value) return;
      const worker = new Worker(new URL("../../../lib/code/regex.worker.ts", import.meta.url), { type: "module" });
      busy.value = true;

      const timeout = setTimeout(() => {
        worker.terminate();
        error.value = "Expression timed out. Simplify the pattern.";
        busy.value = false;
      }, 2000);

      worker.onmessage = ({ data }) => {
        clearTimeout(timeout);
        error.value = data.error || "";
        count.value = data.count || 0;
        result.value = data.text || "";
        busy.value = false;
        worker.terminate();
      };

      worker.postMessage({ pattern: pattern.value, flags: flags.value, input: input.value });

      cleanup(() => {
        worker.terminate();
        clearTimeout(timeout);
      });
    },
    { immediate: true },
  );
</script>

<template>
  <div class="stack">
    <div class="fields pattern-flags">
      <label
        >Pattern<input
          v-model="pattern"
          spellcheck="false"
        />
      </label>
      <label
        >Flags<input
          v-model="flags"
          spellcheck="false"
        />
      </label>
    </div>
    <div class="twin">
      <EditorBox
        v-model="input"
        title="Input"
        accept=".txt,.json,.html,.js,.ts,.css,.jsx,.tsx,.md"
      />
      <OutputBox
        :text="result"
        :title="'Matches · ' + count + (count === 1000 ? '+' : '')"
      />
    </div>
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
    <p
      v-else-if="busy"
      class="note"
    >
      Working…
    </p>
  </div>
</template>

<style scoped>
  .bench .fields.pattern-flags {
    grid-template-columns: minmax(0, 1fr) minmax(75px, 20%);
  }
  .error {
    white-space: pre-wrap;
  }
</style>
