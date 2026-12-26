<script setup lang="ts">
  import { units } from "~~/lib/converters";
  import { message } from "~~/lib/shared/files";

  const error = ref("");
  const output = ref("");
  const unit = ref("px");
  const font = ref(16);
  const parent = ref(16);
  const value = ref(24);

  watchEffect(() => {
    output.value = "";
    error.value = "";

    try {
      output.value = units(value.value, unit.value, font.value, parent.value).join("\n");
    } catch (e) {
      error.value = message(e);
    }
  });
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label
        >Value<input
          v-model.number="value"
          type="number"
          step="any"
        />
      </label>
      <label
        >From<select v-model="unit">
          <option
            v-for="name in ['px', 'rem', 'em', 'pt']"
            :key="name"
          >
            {{ name }}
          </option>
        </select>
      </label>
      <label
        >Root size (px)<input
          v-model.number="font"
          type="number"
          min="1"
        />
      </label>
      <label
        >Parent size (px)<input
          v-model.number="parent"
          type="number"
          min="1"
        />
      </label>
    </div>
    <div
      v-if="output"
      class="fields"
    >
      <div
        v-for="text in output.split('\n')"
        :key="text"
        class="stack metric"
      >
        <b>{{ text }}</b>
        <CopyButton :text="text" />
      </div>
    </div>
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
  </div>
</template>
