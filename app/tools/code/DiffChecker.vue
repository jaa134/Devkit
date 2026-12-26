<script setup lang="ts">
  import { ArrowLeftRight, ArrowUp, ArrowDown, Check } from "@lucide/vue";
  import { sortedJsonForDiff } from "~~/lib/code/format";
  import { compareLines } from "~~/lib/code/compare";
  import { message } from "~~/lib/shared/files";

  const ignoreKeyOrder = usePreference("diff-ignore-key-order", false);
  const original = ref('{\n  "theme": "dark",\n  "layout": { "gap": 12, "columns": 3 }\n}');
  const modified = ref('{\n  "layout": { "columns": 3, "gap": 12 },\n  "theme": "dark"\n}');
  const accept = "text/*,.json,.html,.js,.ts,.css,.jsx,.tsx,.md";
  const settings = reactive({ spaces: false, casing: false, blank: false });

  const side = usePreference("diff-side", false),
    only = ref(false);

  const ignore = ref(""),
    match = ref(""),
    byId = ref(false);

  const json = computed(() => ignoreKeyOrder.value || !!ignore.value.trim() || byId.value);
  const { editors, partner } = useWorkspace();
  const linked = computed(() => partner.value === "diff" && editors.linked.value);
  const current = ref(1);
  const view = ref<HTMLElement>();

  function prepare(source: string): { text?: string; problem?: string } {
    if (!json.value) return { text: source };
    if (!source.trim()) return {};

    try {
      return {
        text: sortedJsonForDiff(source, {
          sortKeys: ignoreKeyOrder.value,
          ignore: ignore.value
            .split(",")
            .map((p) => p.trim())
            .filter(Boolean),
          matchBy: byId.value ? match.value.trim() || "id" : undefined,
        }),
      };
    } catch (e) {
      return { problem: message(e) };
    }
  }

  const left = computed(() => prepare(original.value));
  const right = computed(() => prepare(modified.value));

  const result = computed(() => {
    const a = left.value.text,
      b = right.value.text;

    if (a === undefined || b === undefined) return;

    try {
      return compareLines(a, b, { ...settings, json: json.value });
    } catch (e) {
      return { problem: message(e) };
    }
  });

  const diff = computed(() => (result.value && "rows" in result.value ? result.value : undefined));
  const visible = computed(() => diff.value?.rows.filter((r) => !only.value || r.change) ?? []);

  watch(diff, () => {
    current.value = 1;
    if (view.value) view.value.scrollTop = 0;
  });

  function jump(offset: number) {
    const n = diff.value?.total;
    if (!n || !view.value) return;
    current.value = ((current.value - 1 + offset + n) % n) + 1;
    const row = view.value.querySelector<HTMLElement>('[data-change="' + current.value + '"]');
    if (row) view.value.scrollTop = Math.max(0, row.offsetTop - 38);
  }

  function swap() {
    [original.value, modified.value] = [modified.value, original.value];
  }

  useIncoming(async (files) => {
    original.value = await files[0]!.text();
    if (files[1]) modified.value = await files[1].text();
  });
</script>

<template>
  <div class="stack">
    <div class="row apart">
      <div class="row options">
        <label class="inline"
          ><input
            v-model="ignoreKeyOrder"
            type="checkbox"
          />Ignore JSON key order</label
        >
        <label class="inline"
          ><input
            v-model="settings.spaces"
            type="checkbox"
          />Ignore whitespace</label
        >
        <label class="inline"
          ><input
            v-model="settings.casing"
            type="checkbox"
          />Ignore case</label
        >
        <label class="inline"
          ><input
            v-model="settings.blank"
            type="checkbox"
          />Ignore blank lines</label
        >
      </div>
      <div class="row">
        <button
          class="btn"
          :disabled="linked"
          @click="swap"
        >
          <ArrowLeftRight :size="14" />Swap
        </button>
        <button
          class="btn"
          :disabled="linked || (!original && !modified)"
          @click="
            original = '';
            modified = '';
          "
        >
          Clear both
        </button>
      </div>
    </div>
    <details class="json-options">
      <summary>
        JSON options
        <span
          v-if="byId || ignore.trim()"
          class="tag"
        >
          · Filters active</span
        >
      </summary>
      <div class="fields">
        <label
          >Ignore properties<input
            v-model="ignore"
            placeholder="updatedAt, meta.timestamp, items.*.sku"
        /></label>
        <label class="inline"
          ><input
            v-model="byId"
            type="checkbox"
          />Match arrays by ID</label
        >
        <label v-if="byId"
          >ID property<input
            v-model="match"
            placeholder="id"
        /></label>
      </div>
      <p class="note">
        Enter comma-separated keys or paths. Arrays keep their order unless matched by a unique ID. Line numbers refer
        to the formatted comparison.
      </p>
    </details>
    <div class="twin pair-inputs">
      <EditorBox
        v-model="original"
        title="Original"
        :accept="accept"
        :json="json"
        :problem="left.problem"
      />
      <EditorBox
        v-model="modified"
        title="Modified"
        :accept="accept"
        :json="json"
        :problem="right.problem"
      />
    </div>
    <template v-if="!left.problem && !right.problem">
      <p
        v-if="left.text === undefined || right.text === undefined"
        class="note"
        role="status"
      >
        Enter JSON in both editors to compare.
      </p>
      <p
        v-else-if="result && 'problem' in result"
        class="error"
        role="alert"
      >
        {{ result.problem }}
      </p>
      <p
        v-else-if="!diff?.total"
        class="row pass"
        role="status"
      >
        <Check
          :size="16"
          aria-hidden="true"
        />No differences
      </p>
      <template v-else>
        <div class="row apart">
          <div
            class="row counts"
            role="status"
          >
            <strong>Changes</strong>
            <span class="pass">+{{ diff.counts.added }} added</span>
            <span class="minus">−{{ diff.counts.removed }} removed</span>
            <span>{{ diff.counts.modified }} modified</span>
          </div>
          <div class="row diff-actions">
            <label class="inline"
              ><input
                v-model="only"
                type="checkbox"
              />Changes only</label
            >
            <select
              v-model="side"
              aria-label="Diff view"
            >
              <option :value="false">Unified</option>
              <option :value="true">Side by side</option>
            </select>
            <div
              v-if="diff.total > 1"
              class="row jump-controls"
            >
              <button
                class="btn"
                aria-label="Previous change"
                @click="jump(-1)"
              >
                <ArrowUp :size="14" />
              </button>
              <span class="note">{{ current }} / {{ diff.total }}</span>
              <button
                class="btn"
                aria-label="Next change"
                @click="jump(1)"
              >
                <ArrowDown :size="14" />
              </button>
            </div>
          </div>
        </div>
        <div
          ref="view"
          class="diff"
          tabindex="0"
          aria-label="Comparison"
          role="region"
        >
          <div
            v-if="side"
            class="paired labels"
          >
            <strong>Original</strong><strong>Modified</strong>
          </div>
          <div
            v-for="(row, i) in visible"
            :key="i"
            class="line"
            :class="{ paired: side, selected: row.change === current }"
            :data-change="row.change"
          >
            <template
              v-for="(cell, j) in [row.left, row.right]"
              :key="j"
            >
              <div
                v-if="side || (cell && (row.change || j === 0))"
                class="cell"
                :class="{ added: row.change && cell && j === 1, removed: row.change && cell && j === 0 }"
                :data-num="cell?.num"
                :data-sign="cell && row.change ? (j ? '+' : '−') : ''"
              >
                <code v-if="cell?.parts?.length"
                  ><span
                    v-for="(part, k) in cell.parts"
                    :key="k"
                    :class="{ hot: part.highlight }"
                    >{{ part.text }}</span
                  ></code
                >
                <code v-else>{{ cell?.text }}</code>
              </div>
            </template>
          </div>
        </div>
      </template>
    </template>
  </div>
</template>

<style scoped>
  .row.jump-controls {
    flex-wrap: nowrap;
  }
  .row select {
    width: auto;
  }
  .row.options,
  .row.counts {
    column-gap: 16px;
    font-size: 13px;
  }
  .json-options summary {
    cursor: pointer;
    color: var(--accent);
  }
  .json-options .fields {
    margin: 10px 0;
    align-items: end;
  }
  .pass,
  .added {
    color: var(--good);
  }
  .minus,
  .removed {
    color: var(--bad);
  }
  .diff {
    position: relative;
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: 8px;
    max-height: 48vh;
    overflow: auto;
    font: 13px/1.65 var(--mono);
  }
  .cell {
    display: grid;
    grid-template-columns: 4ch 2ch minmax(0, 1fr);
    gap: 6px;
    min-height: 1.65em;
    padding: 1px 7px;
  }
  .cell:before {
    content: attr(data-num);
    text-align: right;
    color: var(--quiet);
    grid-column: 1;
  }
  .cell:after {
    content: attr(data-sign);
    grid-column: 2;
    grid-row: 1;
    text-align: center;
  }
  .cell code {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    grid-column: 3;
    tab-size: 2;
    font: inherit;
  }
  .paired {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .paired > :last-child {
    border-left: 1px solid var(--line);
  }
  .labels {
    position: sticky;
    top: 0;
    background: var(--panel);
    border-bottom: 1px solid var(--line);
    z-index: 1;
  }
  .labels strong {
    padding: 5px 10px;
    font-family: var(--display);
  }
  .added {
    background: #0d674845;
  }
  .removed {
    background: #90233a42;
  }
  .added .hot {
    background: #06714988;
  }
  .removed .hot {
    background: #aa2c4d88;
  }
  .selected {
    box-shadow: inset 3px 0 var(--accent);
  }
  @container bench (max-width:600px) {
    .bench .row.options {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 5px 10px;
    }
    .bench .diff-actions,
    .bench .jump-controls {
      gap: 4px;
    }
    .diff-actions label.inline {
      font-size: 12px;
    }
    .diff-actions .jump-controls .btn {
      padding-inline: 6px;
    }
    .options label.inline {
      font-size: 12px;
      line-height: 1.25;
    }

    .paired {
      min-width: 540px;
    }
    .cell {
      padding-inline: 3px;
      gap: 3px;
    }
  }
</style>
