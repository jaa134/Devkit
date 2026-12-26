<script setup lang="ts">
  import { message } from "~~/lib/shared/files";

  const {
    columns,
    topic,
    placeholder,
    load,
    linked = false,
  } = defineProps<{
    columns: string[];
    topic: string;
    placeholder: string;
    load: () => Promise<string[][]>;
    linked?: boolean;
  }>();

  const query = ref("");
  const limit = ref(80);
  const reference = shallowRef<string[][]>([]);

  const results = computed(() => {
    const words = query.value.toLowerCase().split(/\s+/);
    return reference.value.filter((row) => words.every((word) => row.join(" ").toLowerCase().includes(word)));
  });

  watch(query, () => (limit.value = 80));
  const refError = ref("");

  onMounted(async () => {
    try {
      reference.value = await load();
    } catch (e) {
      refError.value = message(e);
    }
  });
</script>

<template>
  <div class="stack">
    <label
      >Search {{ topic }} · {{ results.length.toLocaleString() }} results<input
        v-model="query"
        type="search"
        :placeholder="placeholder"
      />
    </label>
    <slot />
    <p
      v-if="refError"
      class="error"
    >
      {{ refError }}
    </p>
    <div
      tabindex="0"
      class="scroll"
    >
      <table>
        <thead>
          <tr>
            <th
              v-for="col in columns"
              :key="col"
            >
              {{ col }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in results.slice(0, limit)"
            :key="row[0]"
          >
            <td v-if="linked">
              <a
                :href="row[1]"
                target="_blank"
                rel="noreferrer"
                >{{ row[0] }}</a
              >
            </td>
            <td
              v-for="(item, j) in row.slice(linked ? 2 : 0)"
              :key="j"
              :class="{ tag: !j && !linked }"
            >
              {{ item }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <button
      v-if="results.length > limit"
      class="btn"
      @click="limit += 100"
    >
      Show next 100
    </button>
  </div>
</template>

<style scoped>
  a {
    color: var(--accent);
    text-underline-offset: 3px;
  }
</style>
