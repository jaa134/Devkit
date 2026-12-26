<script setup lang="ts">
  import { ArrowUpRight } from "@lucide/vue";
  import { tools, categories } from "~~/lib/catalog";
  import { message } from "~~/lib/shared/files";

  const {
    primary,
    partner,
    snippets: { remember },
    tabs,
    editors,
    notice,
    mode,
    show,
  } = useWorkspace();

  const { editor, output, indent } = editors;
  const { focus } = tabs;
  const newTab = mode.value === "tabs";
  const query = ref("");
  const index = ref(0);
  const list = ref<HTMLElement>();

  async function format() {
    const target = editor.value;
    if (!target) return;
    const text = target.value;
    const { prettify, detectLanguage } = await import("~~/lib/code/pretty");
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

    if (!newTab) {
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
      commands.push({ label: "Workspace settings", hint: "Editor and layouts", run: () => show("settings") });
      commands.push({ label: "New tab", hint: "Open another tool", run: () => show("tabs") });
    }

    for (const item of tools) {
      if (newTab && item.id === primary.value) continue;

      commands.push({
        label: item.title,
        hint: categories[item.group].name,
        run: () => tabs.open(item.id, newTab),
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
    mode.value = undefined;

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
</script>

<template>
  <WorkspaceDialog :title="newTab ? 'New tab' : 'Command palette'">
    <input
      v-model="query"
      autofocus
      type="text"
      :placeholder="newTab ? 'Find a tool…' : 'Search actions and tools…'"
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
  </WorkspaceDialog>
</template>

<style scoped>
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
</style>
