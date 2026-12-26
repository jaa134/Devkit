<script setup lang="ts">
  import { convertCase, cases, slug, entities, lorem } from "~~/lib/text";

  const { id } = defineProps<{ id: string }>();
  const input = ref("");
  const mode = ref("camelCase");
  const lines = ref("Ascending");
  const unique = ref(false);
  const trim = ref(false);
  const decode = ref(false);
  const find = ref("");
  const replacement = ref("");
  const amount = ref(3);

  const stats = computed(() => {
    const text = input.value;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;

    return {
      Words: words,
      Characters: [...text].length,
      "Without spaces": [...text.replace(/\s/g, "")].length,
      Lines: text ? text.split("\n").length : 0,
      "Reading time": Math.ceil(words / 220) + " min",
      Bytes: new TextEncoder().encode(text).length,
    };
  });

  const output = computed(() => {
    const text = input.value;

    switch (id) {
      case "slug":
        return slug(text);
      case "case":
        return convertCase(text, mode.value);
      case "replace":
        return find.value ? text.split(find.value).join(replacement.value) : text;
      case "entities":
        return entities(text, decode.value);
      case "lorem":
        return lorem(amount.value);

      case "lines": {
        let items = text.split("\n");
        if (trim.value) items = items.map((item) => item.trim()).filter(Boolean);
        if (unique.value) items = [...new Set(items)];
        if (lines.value === "Reverse") items.reverse();
        if (lines.value === "Ascending" || lines.value === "Descending")
          items.sort(
            (a, b) => a.localeCompare(b, undefined, { numeric: true }) * (lines.value === "Ascending" ? 1 : -1),
          );
        return items.join("\n");
      }

      default:
        return "";
    }
  });

  useIncoming(async (files) => {
    input.value = await files[0]!.text();
  });
</script>

<template>
  <div
    class="stack"
    :class="{ 'short-entry': id === 'slug' || id === 'case' }"
  >
    <label v-if="id === 'case'"
      >Output case<select v-model="mode">
        <option
          v-for="name in cases"
          :key="name"
        >
          {{ name }}
        </option>
      </select></label
    >
    <label v-if="id === 'lorem'"
      >Paragraphs · {{ amount
      }}<input
        v-model.number="amount"
        type="range"
        min="1"
        max="20"
    /></label>
    <label v-if="id === 'entities'"
      >Action<select v-model="decode">
        <option :value="false">Escape HTML</option>
        <option :value="true">Decode entities</option>
      </select></label
    >
    <div
      v-if="id === 'replace'"
      class="fields"
    >
      <label
        >Find · {{ find ? input.split(find).length - 1 : 0 }} matches<input
          v-model="find"
          placeholder="Exact text"
      /></label>
      <label>Replace with<input v-model="replacement" /></label>
    </div>
    <div
      v-if="id === 'lines'"
      class="fields"
    >
      <label
        >Order<select v-model="lines">
          <option
            v-for="name in ['Ascending', 'Descending', 'Reverse', 'Original']"
            :key="name"
          >
            {{ name }}
          </option>
        </select></label
      >
      <label class="inline"
        ><input
          v-model="unique"
          type="checkbox"
        />Remove duplicates</label
      >
      <label class="inline"
        ><input
          v-model="trim"
          type="checkbox"
        />Trim and omit empty lines</label
      >
    </div>
    <div :class="id === 'count' || id === 'lorem' ? 'stack' : 'twin'">
      <EditorBox
        v-if="id !== 'lorem'"
        v-model="input"
        accept="text/*,.md"
      />
      <div
        v-if="id === 'count'"
        class="fields stats"
      >
        <div
          v-for="(n, key) in stats"
          :key="key"
          class="metric"
        >
          <b>{{ n }}</b>{{ key }}
        </div>
      </div>
      <OutputBox
        v-else
        :text="output"
        file="output.txt"
      />
    </div>
  </div>
</template>

<style scoped>
  @container bench (min-width:300px) and (max-width:680px) {
    .bench .fields.stats {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 7px;
    }
    .stats .metric {
      font-size: 12px;
      padding: 8px;
    }
    .stats .metric b {
      font-size: 18px;
    }
  }
</style>
