<script setup lang="ts">
  import { Trash2 } from "@lucide/vue";

  const input = useTextInput("https://example.org/products?color=violet&size=m#details");

  const url = computed(() => {
    try {
      return new URL(input.value);
    } catch {
      return null;
    }
  });

  const pairs = ref<[string, string][]>([]);
  const source = ref("");

  function readUrl() {
    pairs.value = url.value ? [...url.value.searchParams.entries()] : [];
    source.value = input.value;
  }

  watch(input, readUrl, { immediate: true, flush: "sync" });

  const edited = computed(() => {
    if (!url.value) return "";
    const u = new URL(source.value);
    u.search = new URLSearchParams(pairs.value).toString();
    return u.href;
  });
</script>

<template>
  <div class="stack">
    <label
      >URL<input
        v-model="input"
        type="url"
      />
    </label>
    <template v-if="url">
      <div class="fields">
        <div
          v-for="(v, k) in { Protocol: url.protocol, Host: url.host, Path: url.pathname, Fragment: url.hash }"
          :key="k"
          class="metric"
        >
          <strong>{{ k }}</strong>
          <p>{{ v || "—" }}</p>
        </div>
      </div>
      <strong>Parameters</strong>
      <div
        v-for="(pair, i) in pairs"
        :key="i"
        class="param"
      >
        <input
          v-model="pair[0]"
          :aria-label="'Parameter ' + (i + 1)"
        />
        <input
          v-model="pair[1]"
          :aria-label="'Value ' + (i + 1)"
        />
        <button
          class="icon-button"
          aria-label="Remove parameter"
          @click="pairs.splice(i, 1)"
        >
          <Trash2 :size="15" />
        </button>
      </div>
      <button
        class="btn"
        @click="pairs.push(['', ''])"
      >
        Add parameter
      </button>
      <OutputBox
        :text="edited"
        title="Edited URL"
        inline
      />
    </template>
    <p
      v-else
      class="error"
    >
      Enter a complete URL including its scheme.
    </p>
  </div>
</template>

<style scoped>
  .metric p {
    font-size: 15px;
    color: var(--text);
    margin-top: 5px;
  }
  .param {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) 32px;
    gap: 6px;
  }
</style>
