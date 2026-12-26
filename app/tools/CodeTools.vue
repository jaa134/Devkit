<script setup lang="ts">
  import { diffLines } from "diff";
  import { marked } from "marked";
  import { Download } from "@lucide/vue";
  import { prettyJson, safePreview, formatCode } from "~~/lib/code";
  import { download, message } from "~~/lib/browser";

  const { id } = defineProps<{ id: string }>();

  const examples: Record<string, string> = {
    json: '{"tool":"Devkit","features":["images","colors","code"],"local":true}',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">\n  <rect x="8" y="8" width="104" height="104" rx="28" fill="#8057ef"/>\n  <path d="M43 43 26 60l17 17m34-34 17 17-17 17M66 34 54 86" fill="none" stroke="white" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>\n</svg>',
    markdown: "# Frontend notes\n\nWrite **Markdown** here.\n\n- Design the layout\n- Check contrast\n- Test on mobile",
    html: "<style>\n  h1 { color: #bd9fff; }\n</style>\n<h1>Hello, world!</h1>\n<p>Edit the markup to preview it here.</p>",
    diff: 'const theme = "dark";\nconst gap = 12;\n',
    regex: "color: #753eff;\nbackground: #fefefe;",
    format: 'const colors=["violet","teal"];function pick(i){return colors[i]}',
  };

  const input = ref(examples[id] || "");
  const second = ref('const theme = "dark";\nconst gap = 16;\nconst width = 240;\n');
  const error = ref("");
  const result = ref("");
  const parser = ref("babel");
  const indentation = ref(2);
  const pattern = ref("#[a-f0-9]{6}");
  const flags = ref("gi");
  const count = ref(0);
  const busy = ref(false);
  const svgUrl = ref("");
  const diff = computed(() => (id === "diff" ? diffLines(input.value, second.value, { timeout: 500 }) : []));

  const extension = computed(() =>
    id === "format"
      ? ({ babel: "js", typescript: "ts" } as Record<string, string>)[parser.value] || parser.value
      : id === "markdown"
        ? "md"
        : id,
  );

  const preview = computed(() => (id === "markdown" || id === "html" ? safePreview(result.value) : ""));
  const checker = ref(false);

  function svg() {
    const doc = new DOMParser().parseFromString(input.value, "image/svg+xml");
    if (doc.querySelector("parsererror") || doc.documentElement.localName !== "svg")
      throw Error("Enter a complete, well-formed SVG document.");
    if (!doc.documentElement.hasAttribute("xmlns"))
      doc.documentElement.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const blob = new Blob([new XMLSerializer().serializeToString(doc.documentElement)], { type: "image/svg+xml" });
    svgUrl.value = URL.createObjectURL(blob);
  }

  watch(
    [input, parser, indentation, pattern, flags],
    (_, __, cleanup) => {
      error.value = "";
      result.value = "";
      count.value = 0;
      busy.value = false;
      if (!input.value || id === "diff") return;

      if (id === "regex") {
        const worker = new Worker(new URL("../../lib/regex.worker.ts", import.meta.url), { type: "module" });
        busy.value = true;

        const timeout = setTimeout(() => {
          worker.terminate();
          error.value = "Expression timed out. Simplify the pattern.";
          busy.value = false;
        }, 2000);

        worker.onmessage = ({ data }) => {
          clearTimeout(timeout);
          error.value = data.error || "";
          count.value = data.count || 0;
          result.value = data.text || "";
          busy.value = false;
          worker.terminate();
        };

        worker.postMessage({ pattern: pattern.value, flags: flags.value, input: input.value });

        cleanup(() => {
          worker.terminate();
          clearTimeout(timeout);
        });

        return;
      }

      let stale = false;

      const timer = setTimeout(
        async () => {
          try {
            if (id === "svg") svg();
            if (id === "json") result.value = prettyJson(input.value, indentation.value);

            if (id === "format") {
              busy.value = true;
              const formatted = await formatCode(input.value, parser.value, indentation.value);
              if (!stale) result.value = formatted;
            }

            if (id === "markdown") result.value = marked.parse(input.value, { async: false });
            if (id === "html") result.value = input.value;
          } catch (e) {
            if (!stale) error.value = message(e);
          } finally {
            if (!stale) busy.value = false;
          }
        },
        id === "format" ? 220 : 60,
      );

      cleanup(() => {
        stale = true;
        clearTimeout(timer);

        if (svgUrl.value) {
          URL.revokeObjectURL(svgUrl.value);
          svgUrl.value = "";
        }
      });
    },
    { immediate: true },
  );

  useIncoming(async (files) => {
    input.value = await files[0]!.text();
  });
</script>

<template>
  <div class="stack">
    <div
      v-if="id === 'json' || id === 'format'"
      class="fields"
    >
      <label v-if="id === 'format'"
        >Language<select v-model="parser">
          <option value="babel">JavaScript / JSX</option>
          <option value="typescript">TypeScript / TSX</option>
          <option value="css">CSS</option>
          <option value="html">HTML</option>
        </select></label
      >
      <label
        >Formatting<select v-model="indentation">
          <option :value="2">2 spaces</option>
          <option :value="4">4 spaces</option>
          <option
            v-if="id === 'json'"
            :value="0"
          >
            Minify
          </option>
        </select></label
      >
    </div>
    <div
      v-if="id === 'regex'"
      class="fields"
    >
      <label
        >Pattern<input
          v-model="pattern"
          spellcheck="false"
      /></label>
      <label
        >Flags<input
          v-model="flags"
          spellcheck="false"
      /></label>
    </div>
    <div class="twin">
      <EditorBox
        v-model="input"
        :problem="id === 'json' ? error : undefined"
        :json="id === 'json'"
        :title="id === 'diff' ? 'Original' : id === 'svg' ? 'SVG code' : 'Input'"
        :accept="id === 'svg' ? '.svg' : '.txt,.json,.html,.js,.ts,.css,.jsx,.tsx,.md'"
      />
      <EditorBox
        v-if="id === 'diff'"
        v-model="second"
        title="Modified"
        accept="text/*,.json,.ts,.js"
      />
      <div
        v-else-if="['svg', 'markdown', 'html'].includes(id)"
        class="stack"
      >
        <div class="row apart">
          <strong>Preview</strong>
          <div class="row">
            <CopyButton
              v-if="id === 'markdown'"
              label="Copy HTML"
              :text="result"
            />
            <button
              class="btn"
              :disabled="!input"
              @click="download(input, 'devkit.' + extension)"
            >
              <Download :size="15" />Save {{ extension.toUpperCase() }}
            </button>
          </div>
        </div>
        <div
          v-if="id === 'svg'"
          class="stage svg-preview"
          :class="{ checkers: checker }"
        >
          <img
            v-if="svgUrl"
            :src="svgUrl"
            alt="SVG preview"
            @error="error = 'Unable to render this SVG.'"
          />
        </div>
        <iframe
          v-else
          title="Static preview"
          sandbox=""
          :srcdoc="preview"
        />
        <label
          v-if="id === 'svg'"
          class="inline"
          ><input
            v-model="checker"
            type="checkbox"
          />Transparency grid</label
        >
        <p
          v-else
          class="note"
        >
          Preview only. Scripts and remote assets are disabled.
        </p>
      </div>
      <OutputBox
        v-else
        :text="result"
        :title="id === 'regex' ? 'Matches · ' + count + (count === 1000 ? '+' : '') : 'Output'"
        :file="id === 'regex' ? undefined : 'formatted.' + extension"
      />
    </div>
    <p
      v-if="error && id !== 'json'"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
    <p
      v-else-if="busy"
      class="note"
    >
      Working…
    </p>
    <p
      v-else-if="id === 'json' && result"
      class="pass"
    >
      Valid JSON
    </p>
    <template v-if="id === 'diff'">
      <strong>Changes</strong>
      <pre
        v-if="diff"
        class="code-block diff"
      ><span v-for="(part,i) in diff" :key="i" :class="{added:part.added,removed:part.removed}">{{part.value}}</span></pre>
      <p
        v-else
        class="error"
      >
        Comparison took too long. Try shorter snippets.
      </p>
    </template>
  </div>
</template>

<style scoped>
  iframe,
  .svg-preview {
    width: 100%;
    height: 340px;
    border: 1px solid var(--line);
    border-radius: 10px;
  }
  .svg-preview img {
    width: 100%;
    height: 290px;
  }
  .error {
    white-space: pre-wrap;
  }
  .pass,
  .added {
    color: var(--good);
  }
  .added {
    background: #0d67484b;
  }
  .removed {
    background: #90233a61;
    color: var(--bad);
    text-decoration: line-through;
  }
  .diff span {
    display: block;
  }
</style>
