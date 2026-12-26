<script setup lang="ts">
  import { X, ArrowUpRight } from "@lucide/vue";
  import { tools, categories, toolById } from "~~/lib/catalog";
  import { message } from "~~/lib/browser";

  const { desk, primary, partner, remember } = useWorkspace();

  const {
    showing,
    mode,
    dialog,
    layouts,
    notice,
    editor,
    output,
    fontSizes,
    indentSizes,
    fontSize,
    wrap,
    numbers,
    indent,
    autosave,
    focus,
    ratio,
  } = desk;

  const query = ref(""),
    name = ref(""),
    index = ref(0),
    search = ref<HTMLInputElement>(),
    list = ref<HTMLElement>();

  function title(id: string) {
    return toolById(id)?.title;
  }

  function reset() {
    query.value = "";
    index.value = 0;
    name.value = "";
    nextTick(() => search.value?.focus());
  }

  async function format() {
    const target = editor.value;
    if (!target) return;
    const text = target.value;
    const { prettify, detectLanguage } = await import("~~/lib/pretty");
    const result = await prettify(text, detectLanguage(text), indent.value, false);
    if (target === editor.value && target.value === text) target.value = result;
  }

  async function copy() {
    const text = output.value?.text || editor.value?.value;
    if (!text) return;
    await navigator.clipboard.writeText(text);
    remember(text);
    notice.value = "Copied.";
  }

  const results = computed(() => {
    const commands: { label: string; hint: string; run: () => unknown }[] = [];

    if (mode.value === "actions") {
      if (editor.value) {
        commands.push({ label: "Format input", hint: "Detect language", run: format });

        commands.push({
          label: "Clear input",
          hint: "Primary editor",
          run: () => {
            if (editor.value) editor.value.value = "";
          },
        });
      }

      if (output.value?.text || editor.value?.value)
        commands.push({ label: output.value?.text ? "Copy output" : "Copy input", hint: "Clipboard", run: copy });
      if (partner.value) commands.push({ label: "Close split view", hint: "Esc", run: () => (partner.value = "") });
      if (primary.value)
        commands.push({
          label: focus.value ? "Exit focus mode" : "Focus mode",
          hint: "Workspace",
          run: () => (focus.value = !focus.value),
        });
      commands.push({ label: "Workspace settings", hint: "Editor and layouts", run: () => desk.show("settings") });
      commands.push({ label: "New tab", hint: "Open another tool", run: () => desk.show("tabs") });
    }

    for (const item of tools) {
      if (mode.value === "tabs" && item.id === primary.value) continue;

      commands.push({
        label: item.title,
        hint: categories[item.group].name,
        run: () => desk.open(item.id, mode.value === "tabs"),
      });
    }

    return commands.filter((c) =>
      query.value
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((word) => (c.label + " " + c.hint).toLowerCase().includes(word)),
    );
  });

  async function choose(n: number) {
    const item = results.value[n];
    if (!item) return;
    dialog.value?.close();

    try {
      await item.run();
    } catch (e) {
      notice.value = message(e);
    }
  }

  function move(by: number) {
    if (!results.value.length) return;
    index.value = (index.value + by + results.value.length) % results.value.length;
    nextTick(() => list.value?.children[index.value]?.scrollIntoView({ block: "nearest" }));
  }

  watch(query, () => {
    index.value = 0;
    if (list.value) list.value.scrollTop = 0;
  });

  watch(mode, reset);

  function save() {
    desk.saveLayout(name.value);
    name.value = "";
  }
</script>

<template>
  <dialog
    ref="dialog"
    :aria-label="mode === 'settings' ? 'Workspace settings' : mode === 'tabs' ? 'New tab' : 'Command palette'"
    @click.self="dialog?.close()"
    @close="
      if (!dialog?.open) {
        showing = false;
        reset();
      }
    "
  >
    <div
      v-if="showing"
      class="dialog-body stack"
    >
      <div class="row apart">
        <h2>{{ mode === "settings" ? "Workspace settings" : mode === "tabs" ? "New tab" : "Command palette" }}</h2>
        <button
          class="icon-button"
          aria-label="Close dialog"
          @click="dialog?.close()"
        >
          <X :size="17" />
        </button>
      </div>
      <div
        v-if="mode === 'settings'"
        class="stack preferences"
      >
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
          @click="desk.clearDrafts"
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
            @click="desk.restore(l)"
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
      </div>
      <div
        v-else
        class="stack preferences"
      >
        <input
          ref="search"
          v-model="query"
          autofocus
          type="text"
          :placeholder="mode === 'tabs' ? 'Find a tool…' : 'Search actions and tools…'"
          aria-label="Find actions and tools"
          @keydown.up.prevent="move(-1)"
          @keydown.down.prevent="move(1)"
          @keydown.enter.prevent="choose(index)"
        />
        <div
          ref="list"
          class="scroll"
        >
          <button
            v-for="(r, i) in results"
            :key="r.label"
            class="command"
            :class="{ selected: i === index }"
            @click="choose(i)"
          >
            {{ r.label }}<span class="note">{{ r.hint }}</span
            ><ArrowUpRight :size="14" />
          </button>
          <p
            v-if="!results.length"
            class="note"
          >
            No matches.
          </p>
        </div>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
  .preferences {
    padding: 0;
    border: none;
    box-shadow: none;
  }
  .preferences form input {
    flex: 1 1 130px;
  }
  .preferences .row {
    column-gap: 16px;
  }
  .command {
    display: flex;
    width: 100%;
    text-align: left;
    align-items: center;
    gap: 10px;
    padding: 10px;
    border-radius: 7px;
    font-size: 14px;
  }
  .command .note {
    margin-left: auto;
    text-align: right;
  }
  .command:is(.selected, :hover) {
    background: var(--tint);
    color: var(--accent);
  }
  .layout-btn {
    display: grid;
    text-align: left;
    max-width: 70%;
    overflow-wrap: anywhere;
  }
</style>
