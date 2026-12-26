<script setup lang="ts">
  const input = useTextInput("");
  const lines = ref("Ascending");
  const unique = ref(false);
  const trim = ref(false);

  const output = computed(() => {
    const text = input.value;
    let items = text.split("\n");
    if (trim.value) items = items.map((item) => item.trim()).filter(Boolean);
    if (unique.value) items = [...new Set(items)];
    if (lines.value === "Reverse") items.reverse();
    if (lines.value === "Ascending" || lines.value === "Descending")
      items.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }) * (lines.value === "Ascending" ? 1 : -1));
    return items.join("\n");
  });
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label
        >Order<select v-model="lines">
          <option
            v-for="name in ['Ascending', 'Descending', 'Reverse', 'Original']"
            :key="name"
          >
            {{ name }}
          </option>
        </select>
      </label>
      <label class="inline">
        <input
          v-model="unique"
          type="checkbox"
        />Remove duplicates</label
      >
      <label class="inline">
        <input
          v-model="trim"
          type="checkbox"
        />Trim and omit empty lines</label
      >
    </div>
    <div class="twin">
      <EditorBox
        v-model="input"
        accept="text/*,.md"
      />
      <OutputBox
        :text="output"
        file="output.txt"
      />
    </div>
  </div>
</template>
