<script setup lang="ts">
  import { roles } from "aria-query";

  const input = useTextInput("");
  const roleEntries = roles.entries().filter(([, r]) => !r.abstract);

  const roleList = computed(() =>
    roleEntries.filter(([key, r]) =>
      [key, ...Object.keys(r.props)].join(" ").includes(input.value.trim().toLowerCase()),
    ),
  );

  const details = ref("button");

  const current = computed(
    () =>
      roleEntries.find(([k]) => k === details.value)?.[1] as (typeof roleEntries)[number][1] & {
        accessibleNameRequired: boolean;
        nameFrom: string[];
      },
  );

  watch(roleList, (rows) => {
    if (rows[0] && !rows.some(([key]) => key === details.value)) details.value = rows[0][0];
  });
</script>

<template>
  <div class="split">
    <div class="stack">
      <label
        >Find a role or property<input
          v-model="input"
          type="search"
          placeholder="button, aria-checked…"
        />
      </label>
      <div
        tabindex="0"
        class="scroll roles"
      >
        <button
          v-for="[key] in roleList"
          :key="key"
          :class="{ chosen: key === details }"
          @click="details = key"
        >
          {{ key }}
        </button>
      </div>
    </div>
    <div
      v-if="roleList.length"
      class="stack"
    >
      <div class="row apart">
        <h2>{{ details }}</h2>
        <CopyButton
          :text="'role=&quot;' + details + '&quot;'"
          label="Copy role"
        />
      </div>
      <p>
        Accessible name {{ current.accessibleNameRequired ? "required" : "optional" }} ·
        {{ current.nameFrom.join(", ") }}
      </p>
      <strong>Required properties</strong>
      <code>{{ Object.keys(current.requiredProps).join(", ") || "None" }}</code>
      <strong>Supported properties</strong>
      <div class="row">
        <code
          v-for="key in Object.keys(current.props)"
          :key="key"
          class="tag"
          >{{ key }}</code
        >
      </div>
      <p class="note">Prefer a native HTML element when one provides the right semantics and behavior.</p>
      <a
        target="_blank"
        rel="noreferrer"
        :href="'https://www.w3.org/TR/wai-aria-1.2/#' + details"
        >WAI-ARIA specification ↗</a
      >
    </div>
    <p v-else>No matches.</p>
  </div>
</template>

<style scoped>
  .roles button {
    font-size: 13px;
    width: 100%;
    padding: 7px 9px;
    border-radius: 6px;
  }
  .roles button:hover,
  .roles .chosen {
    background: var(--tint);
    color: var(--accent);
  }
  .tag {
    background: var(--bg);
    padding: 4px 7px;
    border-radius: 4px;
  }
  @container bench (max-width:680px) {
    .bench .scroll.roles {
      max-height: 162px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(134px, 100%), 1fr));
      gap: 4px;
    }
    .roles button {
      overflow-wrap: anywhere;
    }
  }
</style>
