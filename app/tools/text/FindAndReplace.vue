<script setup lang="ts">
  const find = ref("");
  const replacement = ref("");

  const input = useTextInput("");
  const output = computed(() => (find.value ? input.value.split(find.value).join(replacement.value) : input.value));
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label
        >Find · {{ find ? input.split(find).length - 1 : 0 }} matches<input
          v-model="find"
          placeholder="Exact text"
        />
      </label>
      <label>Replace with<input v-model="replacement" /> </label>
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
