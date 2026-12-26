<script setup lang="ts">
  import {
    languages,
    languageForFile,
    suffix,
    samples,
    detectLanguage,
    prettify,
    highlight,
    generateTypes,
    type Language,
    type Dialect,
  } from "~~/lib/code/pretty";
  import { message, readableSize } from "~~/lib/shared/files";
  import "highlight.js/styles/github-dark.css";

  const { id } = useToolPanel();
  const lang = ref<Language | "Auto">(id === "sql" ? "SQL" : "Auto");
  const input = ref(samples[id === "sql" ? "SQL" : "JSON"]);
  const effective = computed(() => (lang.value === "Auto" ? detectLanguage(input.value) : lang.value));
  const { indent } = useWorkspace().editors;
  const spaces = ref(indent.value);
  watch(indent, (n) => (spaces.value = n));
  const compact = ref(false);
  const dialect = ref<Dialect>("sql");
  const tree = ref(id === "tree");
  const filter = ref("");
  const all = ref(false);
  const root = ref("Root");
  const parsed = shallowRef<unknown>();
  const result = ref("");
  const error = ref("");
  const busy = ref(false);
  const colored = shallowRef<DocumentFragment>();

  const vTokens = (el: HTMLElement, { value }: { value: DocumentFragment }) => {
    el.replaceChildren(value.cloneNode(true));
  };

  const examples = ref<Language>(id === "sql" ? "SQL" : "JSON");
  const isTree = computed(() => id === "tree" || (id === "pretty" && effective.value === "JSON" && tree.value));
  const outputLang = computed(() => (id === "types" ? "TypeScript" : effective.value));
  const size = computed(() => readableSize(new Blob([result.value]).size));

  function fileLanguage(file: File) {
    if (id === "pretty") {
      lang.value = languageForFile(file.name);
      tree.value = false;
    }

    filter.value = "";
    all.value = false;
  }

  useIncoming(async ([file]) => {
    input.value = await file!.text();
    fileLanguage(file!);
  });

  watch(
    [input, effective, spaces, compact, dialect, root, isTree],
    (_, __, cleanup) => {
      let stale = false;
      busy.value = true;
      result.value = "";
      error.value = "";
      colored.value = undefined;
      parsed.value = undefined;

      const timer = setTimeout(async () => {
        try {
          if (!input.value.trim()) return;
          if (id === "types" || isTree.value) parsed.value = JSON.parse(input.value);
          if (isTree.value) return;

          const text =
            id === "types"
              ? generateTypes(parsed.value, root.value)
              : await prettify(input.value, effective.value, spaces.value, compact.value, dialect.value);

          if (stale) return;
          result.value = text;

          if (text.length < 180000) {
            const html = await highlight(text, outputLang.value);

            if (!stale) {
              const tokens = document.createElement("template");
              tokens.innerHTML = html;
              // Only accept text and span elements created by highlight.js.
              if (
                !tokens.content.querySelector(":not(span)") &&
                [...tokens.content.querySelectorAll("span")].every((node) =>
                  node.getAttributeNames().every((a) => a === "class"),
                )
              )
                colored.value = tokens.content;
            }
          }
        } catch (e) {
          if (!stale) error.value = message(e);
        } finally {
          if (!stale) busy.value = false;
        }
      }, 140);

      cleanup(() => {
        stale = true;
        clearTimeout(timer);
      });
    },
    { immediate: true },
  );

  function loadSample() {
    input.value = samples[examples.value];
    lang.value = examples.value;
    tree.value = false;
  }
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label v-if="id === 'pretty'"
        >Language<select v-model="lang">
          <option value="Auto">Auto · {{ detectLanguage(input) }}</option>
          <option
            v-for="name in languages"
            :key="name"
          >
            {{ name }}
          </option>
        </select></label
      >
      <label v-if="id === 'types'">Root name<input v-model.trim="root" /></label>
      <label v-if="id === 'sql' || (id === 'pretty' && effective === 'SQL')"
        >Dialect<select v-model="dialect">
          <option
            v-for="name in ['sql', 'postgresql', 'mysql', 'sqlite', 'tsql', 'bigquery']"
            :key="name"
            :value="name"
          >
            {{ name.toUpperCase() }}
          </option>
        </select></label
      >
      <template v-if="!isTree && (id === 'pretty' || id === 'sql')">
        <label
          >Mode<select v-model="compact">
            <option :value="false">Pretty print</option>
            <option :value="true">Minify</option>
          </select></label
        >
        <label v-if="!compact"
          >Indentation<select v-model.number="spaces">
            <option
              v-for="n in [2, 4, 8]"
              :key="n"
              :value="n"
            >
              {{ n }} spaces
            </option>
          </select></label
        >
      </template>
      <label
        v-if="id === 'pretty' && effective === 'JSON'"
        class="inline"
        ><input
          v-model="tree"
          type="checkbox"
        />Tree view</label
      >
    </div>
    <div class="twin">
      <div class="stack">
        <EditorBox
          v-model="input"
          :problem="error"
          :json="effective === 'JSON' || id === 'types' || id === 'tree'"
          accept=".js,.jsx,.ts,.html,.xml,.css,.json,.gql,.graphql,.yaml,.yml,.sql,.txt"
          @opened="fileLanguage"
        />
        <div
          v-if="id === 'pretty'"
          class="row demo"
        >
          <select
            v-model="examples"
            aria-label="Sample language"
          >
            <option
              v-for="item in languages"
              :key="item"
            >
              {{ item }}
            </option></select
          ><button
            class="btn"
            @click="loadSample"
          >
            Load sample
          </button>
        </div>
      </div>
      <div
        v-if="isTree"
        class="stack"
      >
        <div class="row apart">
          <strong>JSON tree</strong
          ><button
            class="btn"
            @click="all = !all"
          >
            {{ all ? "Collapse all" : "Expand all" }}
          </button>
        </div>
        <input
          v-model.trim="filter"
          placeholder="Search keys and values"
          aria-label="Search JSON"
        />
        <div class="tree">
          <JsonTreeBranch
            v-if="parsed !== undefined"
            :key="input"
            label="$"
            path="$"
            :depth="0"
            :value="parsed"
            :filter="filter.toLowerCase()"
            :all="all"
          />
        </div>
      </div>
      <div
        v-else
        class="stack formatted"
      >
        <div class="row apart">
          <strong>{{ outputLang }} · {{ size }}</strong>
          <OutputActions
            :text="result"
            :file="'formatted.' + suffix[outputLang]"
          />
        </div>
        <details open>
          <summary>
            {{
              busy
                ? "Processing…"
                : id === "types"
                  ? "Generated types"
                  : compact
                    ? "Minified output"
                    : "Formatted output"
            }}
          </summary>
          <!-- The highlighter escapes source text before adding its own token spans. -->
          <pre
            v-if="colored"
            v-tokens="colored"
            tabindex="0"
            class="code-block"
          />
          <pre
            v-else
            tabindex="0"
            class="code-block"
            >{{ result }}</pre>
        </details>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .demo select {
    width: 145px;
  }
  .tree {
    overflow: auto;
    max-height: 500px;
    padding: 12px;
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: 9px;
  }
  .bench .formatted {
    gap: 8px;
  }
  .formatted details {
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: 9px;
  }
  .formatted summary {
    font-size: 12px;
    padding: 9px 14px;
    cursor: pointer;
    color: var(--quiet);
  }
  .formatted pre {
    border: none;
    border-top: 1px solid var(--line);
    border-radius: 0 0 9px 9px;
    min-height: 302px;
    max-height: 580px;
  }
  @container bench (max-width:680px) {
    .formatted pre {
      min-height: 132px;
    }
  }
</style>
