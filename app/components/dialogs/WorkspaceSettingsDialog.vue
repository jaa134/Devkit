<script setup lang="ts">
  import { toolById } from "~~/lib/catalog";

  const { primary, partner, tabs, editors, notice, mode } = useWorkspace();
  const { layouts, ratio } = tabs;
  const { fontSizes, indentSizes, fontSize, wrap, numbers, indent, autosave, clearDrafts } = editors;
  const name = ref("");

  function title(id: string) {
    return toolById(id)?.title;
  }

  function save() {
    tabs.saveLayout(name.value);
    name.value = "";
  }
</script>

<template>
  <WorkspaceDialog title="Workspace settings">
    <strong>Editor</strong>
    <div class="fields">
      <label
        >Font size<select v-model="fontSize">
          <option
            v-for="n in fontSizes"
            :key="n"
            :value="n"
          >
            {{ n }} px
          </option>
        </select></label
      >
      <label
        >Indentation<select v-model="indent">
          <option
            v-for="n in indentSizes"
            :key="n"
            :value="n"
          >
            {{ n }} spaces
          </option>
        </select></label
      >
    </div>
    <div class="row">
      <label class="inline"
        ><input
          v-model="wrap"
          type="checkbox"
        />Word wrap</label
      ><label class="inline"
        ><input
          v-model="numbers"
          type="checkbox"
        />Line numbers</label
      >
    </div>
    <label class="inline"
      ><input
        v-model="autosave"
        type="checkbox"
      />Auto-save editor drafts</label
    >
    <p class="note">
      Drafts stay in this browser until cleared. Anyone using this browser profile can see them. Leave this off for
      sensitive text.
    </p>
    <button
      class="btn"
      @click="clearDrafts"
    >
      Clear saved drafts
    </button>
    <strong>Saved layouts</strong>
    <form
      v-if="primary"
      class="row"
      @submit.prevent="save"
    >
      <input
        v-model="name"
        aria-label="Layout name"
        placeholder="Layout name"
        maxlength="64"
      />
      <button
        :disabled="!name.trim()"
        class="btn"
      >
        {{ layouts.some((l) => l.name === name.trim()) ? "Replace layout" : "Save layout" }}
      </button>
    </form>
    <p class="note">Layouts remember tools and panel widths. Inputs and live links are excluded.</p>
    <label
      v-if="partner"
      class="inline"
      >Left panel · {{ ratio }}%<input
        v-model.number="ratio"
        type="range"
        min="30"
        max="70"
    /></label>
    <div
      v-for="(l, i) in layouts"
      :key="l.name"
      class="row apart"
    >
      <button
        class="layout-btn"
        @click="
          tabs.restore(l);
          mode = undefined;
        "
      >
        {{ l.name }}
        <span class="note">{{ title(l.primary) }}{{ l.secondary ? " + " + title(l.secondary) : "" }}</span>
      </button>
      <button
        class="btn"
        :aria-label="'Delete layout ' + l.name"
        @click="layouts.splice(i, 1)"
      >
        Delete
      </button>
    </div>
    <p
      v-if="notice"
      role="status"
      class="note"
    >
      {{ notice }}
    </p>
  </WorkspaceDialog>
</template>

<style scoped>
  form input {
    flex: 1 1 130px;
  }
  .row {
    column-gap: 16px;
  }
  .layout-btn {
    display: grid;
    text-align: left;
    max-width: 70%;
    overflow-wrap: anywhere;
  }
</style>
