<script setup lang="ts">
  import { Cron } from "croner";
  import cronstrue from "cronstrue";
  import { message } from "~~/lib/shared/files";

  const fields = ref(["0", "9", "*", "*", "1-5"]);
  const expression = computed(() => fields.value.map((s) => s.trim()).join(" "));

  const schedule = computed(() => {
    try {
      if (fields.value.some((f) => !f.trim() || /\s/.test(f.trim()))) throw Error("Enter one value per cron field.");
      const job = new Cron(expression.value, { paused: true, timezone: "UTC" });

      return {
        label: cronstrue.toString(expression.value, { use24HourTimeFormat: true }),
        times: job.nextRuns(5).map((d) => d.toUTCString()),
      };
    } catch (e) {
      return { error: message(e) };
    }
  });
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label
        v-for="(field, i) in ['Minute', 'Hour', 'Day of month', 'Month', 'Day of week']"
        :key="field"
        >{{ field
        }}<input
          v-model="fields[i]"
          spellcheck="false"
        />
      </label>
    </div>
    <div class="row">
      <button
        v-for="preset in ['*/15 * * * *', '0 9 * * 1-5', '0 0 1 * *']"
        :key="preset"
        class="btn"
        @click="fields = preset.split(' ')"
      >
        {{ preset }}
      </button>
    </div>
    <OutputBox
      title="Cron · UTC"
      :text="expression"
      inline
    />
    <p
      v-if="schedule.error"
      class="error"
    >
      {{ schedule.error }}
    </p>
    <template v-else>
      <strong>{{ schedule.label }} · UTC</strong>
      <p class="note">Next five runs</p>
      <code
        v-for="d in schedule.times"
        :key="d"
        >{{ d }}</code
      >
    </template>
  </div>
</template>
