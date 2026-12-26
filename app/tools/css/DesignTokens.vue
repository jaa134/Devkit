<script setup lang="ts">
  import { Trash2, Plus } from "@lucide/vue";
  import { tokenOutput, type Token } from "~~/lib/css/design";
  import { message } from "~~/lib/shared/files";

  const mode = ref("CSS");

  const tokens = ref<Token[]>([
    { key: "color-brand", value: "#9382ff" },
    { key: "color-surface", value: "#16171b" },
    { key: "spacing-card", value: "1rem" },
    { key: "radius-card", value: "0.625rem" },
  ]);

  const issue = ref("");

  const exportData = computed(() => {
    try {
      return { css: tokenOutput(tokens.value, mode.value), warning: "" };
    } catch (e) {
      return { css: "", warning: message(e) };
    }
  });

  const css = computed(() => exportData.value.css);
  const warning = computed(() => exportData.value.warning);

  async function load(file: File) {
    try {
      const obj = JSON.parse(await file.text());
      if (
        !obj ||
        typeof obj !== "object" ||
        Array.isArray(obj) ||
        !Object.keys(obj).length ||
        Object.values(obj).some((v) => typeof v === "object")
      )
        throw Error("Choose a flat JSON object of token names and values.");
      tokens.value = Object.entries(obj).map(([key, value]) => ({ key, value: String(value) }));
      issue.value = "";
    } catch (e) {
      issue.value = message(e);
    }
  }
</script>

<template>
  <div class="split even">
    <div class="stack">
      <div class="row apart">
        <strong>Tokens</strong>
        <FileDrop
          title="Import JSON"
          compact
          accept=".json"
          @file="load"
        />
      </div>
      <div
        v-for="(token, i) in tokens"
        :key="i"
        class="token"
      >
        <input
          v-model="token.key"
          :aria-label="'Name ' + (i + 1)"
        />
        <input
          v-model="token.value"
          :aria-label="'Value ' + (i + 1)"
        />
        <button
          class="icon-button"
          :disabled="tokens.length === 1"
          :aria-label="'Remove token ' + (i + 1)"
          @click="tokens.splice(i, 1)"
        >
          <Trash2 :size="15" />
        </button>
      </div>
      <button
        class="btn"
        @click="tokens.push({ key: 'token-' + (tokens.length + 1), value: '1rem' })"
      >
        <Plus :size="14" />Add token
      </button>
      <p
        v-if="warning || issue"
        class="error"
      >
        {{ warning || issue }}
      </p>
    </div>
    <div class="stack">
      <label
        >Export<select v-model="mode">
          <option>CSS</option>
          <option>JSON</option>
          <option>Tailwind v4</option>
        </select>
      </label>
      <OutputBox
        :text="css"
        :title="mode"
        :file="mode === 'JSON' ? 'tokens.json' : 'styles.css'"
        small
      />
    </div>
  </div>
</template>

<style scoped>
  .even {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .token {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.8fr) auto;
    align-items: center;
    gap: 6px;
  }
  @container bench (max-width:680px) {
    .even {
      grid-template-columns: 1fr;
    }
  }
</style>
