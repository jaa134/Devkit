<script setup lang="ts">
  const stamp = ref(String(Math.floor(Date.now() / 1000)));
  const milliseconds = ref(false);

  const date = computed(
    () => new Date(stamp.value.trim() ? Number(stamp.value) * (milliseconds.value ? 1 : 1000) : NaN),
  );

  const valid = computed(() => Number.isFinite(date.value.getTime()));

  const local = computed(() =>
    valid.value
      ? new Date(date.value.getTime() - date.value.getTimezoneOffset() * 60000).toISOString().slice(0, 23)
      : "",
  );

  function changeDate(e: Event) {
    const time = new Date((e.target as HTMLInputElement).value).getTime();
    stamp.value = Number.isFinite(time) ? String(time / (milliseconds.value ? 1 : 1000)) : "";
  }
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label
        >Unix timestamp<input
          v-model="stamp"
          inputmode="decimal"
        />
      </label>
      <label
        >Unit<select v-model="milliseconds">
          <option :value="false">Seconds</option>
          <option :value="true">Milliseconds</option>
        </select>
      </label>
      <label
        >Local date and time<input
          type="datetime-local"
          step=".001"
          :value="local"
          @change="changeDate"
        />
      </label>
    </div>
    <button
      class="btn"
      @click="stamp = String(milliseconds ? Date.now() : Math.floor(Date.now() / 1000))"
    >
      Use current time
    </button>
    <template v-if="valid">
      <OutputBox
        title="UTC · ISO 8601"
        :text="date.toISOString()"
        inline
      />
      <OutputBox
        title="Local time"
        :text="date.toString()"
        inline
      />
      <OutputBox
        title="Unix seconds"
        :text="String(date.getTime() / 1000)"
        inline
      />
    </template>
    <p
      v-else
      class="error"
    >
      Enter a valid timestamp.
    </p>
  </div>
</template>
