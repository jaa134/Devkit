<script setup lang="ts">
  import Papa from "papaparse";
  import { message, download } from "~~/lib/shared/files";

  const raw = ref("Component,Status,Uses\nButton,Ready,42\nDialog,Review,13\nTooltip,Ready,7");

  const error = ref(""),
    query = ref(""),
    delimiter = ref(","),
    column = ref(-1),
    dir = ref(1),
    page = ref(0);

  const header = ref<string[]>([]),
    rows = ref<string[][]>([]);

  const inputPanel = ref<HTMLDetailsElement>();
  const perPage = 40;

  const filtered = computed(() => {
    const term = query.value.trim().toLowerCase();

    const result = rows.value
      .map((r, i) => ({ r, i }))
      .filter(({ r }) => !term || r.some((cell) => cell.toLowerCase().includes(term)));

    if (column.value >= 0) {
      const order = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
      result.sort((a, b) => dir.value * order.compare(a.r[column.value]!, b.r[column.value]!));
    }

    return result;
  });

  const csv = computed(() =>
    Papa.unparse([header.value, ...filtered.value.map(({ r }) => r)], {
      delimiter: delimiter.value,
      escapeFormulae: true,
    }),
  );

  const maxPage = computed(() => Math.max(0, Math.ceil(filtered.value.length / perPage) - 1));
  watch(maxPage, (n) => (page.value = Math.min(n, page.value)));
  watch(query, () => (page.value = 0));

  function apply() {
    try {
      const delim = raw.value.split(/\r?\n/)[0]?.includes("\t") ? "\t" : ",";
      const parsed = Papa.parse<string[]>(raw.value, { delimiter: delim, skipEmptyLines: true });
      if (parsed.errors.length) throw Error(parsed.errors[0]!.message);
      const [first, ...data] = parsed.data;
      if (!first) throw Error("Enter a header row.");
      const bad = data.findIndex((r) => r.length !== first.length);
      if (bad !== -1) throw Error("Check the number of cells in row " + (bad + 2) + ".");
      header.value = first;
      rows.value = data;
      error.value = query.value = "";
      column.value = -1;
      page.value = 0;
      delimiter.value = delim;
      if (inputPanel.value) inputPanel.value.open = false;
    } catch (e) {
      error.value = message(e);
    }
  }

  async function open(file: File) {
    raw.value = await file.text();
    apply();
  }

  apply();
  useIncoming(([file]) => open(file!));

  function sort(n: number) {
    dir.value = column.value === n ? -dir.value : 1;
    column.value = n;
    page.value = 0;
  }

  function addRow() {
    column.value = -1;
    query.value = "";
    rows.value.push(header.value.map(() => ""));
    page.value = maxPage.value;
  }

  function addColumn() {
    header.value.push("Column " + (header.value.length + 1));
    for (const row of rows.value) row.push("");
  }

  function removeColumn(n: number) {
    column.value = -1;
    header.value.splice(n, 1);
    for (const row of rows.value) row.splice(n, 1);
  }
</script>

<template>
  <div class="stack">
    <div class="row apart">
      <div class="row">
        <FileDrop
          compact
          title="Open CSV or TSV"
          accept=".csv,.tsv,.txt"
          @file="open"
        /><button
          class="btn"
          @click="addRow"
        >
          Add row</button
        ><button
          class="btn"
          @click="addColumn"
        >
          Add column
        </button>
      </div>
      <div class="row">
        <select
          v-model="delimiter"
          aria-label="Export format"
        >
          <option value=",">CSV</option>
          <option :value="'\t'">TSV</option>
        </select>
        <button
          class="btn primary"
          @click="download(csv, delimiter === ',' ? 'table.csv' : 'table.tsv', 'text/plain;charset=utf-8')"
        >
          Export {{ filtered.length }} rows
        </button>
      </div>
    </div>
    <details ref="inputPanel">
      <summary>Paste CSV or TSV</summary>
      <textarea
        v-model="raw"
        class="tiny"
        aria-label="Delimited text"
      /><button
        class="btn"
        @click="apply"
      >
        Replace table
      </button>
    </details>
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
    <div class="row apart">
      <input
        v-model="query"
        type="search"
        aria-label="Filter rows"
        placeholder="Filter rows…"
      /><span class="note">{{ filtered.length }} of {{ rows.length }} rows · {{ header.length }} columns</span
      ><button
        v-if="column >= 0"
        class="btn"
        @click="column = -1"
      >
        Original order
      </button>
    </div>
    <div
      tabindex="0"
      class="scroll"
    >
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th
              v-for="(_, j) in header"
              :key="j"
              :aria-sort="column === j ? (dir > 0 ? 'ascending' : 'descending') : undefined"
            >
              <div class="head">
                <input
                  v-model="header[j]"
                  :aria-label="'Column ' + (j + 1)"
                />
                <button
                  class="btn"
                  :aria-label="'Sort by ' + header[j]"
                  @click="sort(j)"
                >
                  {{ column === j ? (dir > 0 ? "↑" : "↓") : "↕" }}
                </button>
                <button
                  class="btn"
                  :disabled="header.length === 1"
                  :aria-label="'Delete column ' + (j + 1)"
                  @click="removeColumn(j)"
                >
                  ×
                </button>
              </div>
            </th>
            <th>Remove</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="{ r, i } in filtered.slice(page * perPage, (page + 1) * perPage)"
            :key="i"
          >
            <td>{{ i + 1 }}</td>
            <td
              v-for="(_, j) in header"
              :key="j"
            >
              <textarea
                rows="1"
                :value="r[j]"
                :aria-label="header[j] + ' row ' + (i + 1)"
                @change="r[j] = ($event.target as HTMLTextAreaElement).value"
              />
            </td>
            <td>
              <button
                class="btn"
                :aria-label="'Delete row ' + (i + 1)"
                @click="rows.splice(i, 1)"
              >
                ×
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="row apart">
      <p class="note">Exports the filtered rows in display order. Formula-like cells are escaped for spreadsheets.</p>
      <div
        v-if="maxPage"
        class="row"
      >
        <button
          class="btn"
          :disabled="!page"
          @click="page--"
        >
          Previous</button
        >{{ page + 1 }} / {{ maxPage + 1
        }}<button
          class="btn"
          :disabled="page >= maxPage"
          @click="page++"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .head {
    display: flex;
    gap: 4px;
    min-width: 190px;
    align-items: center;
  }
  .head input {
    flex: 1;
  }
  .stack table :is(td, th) {
    padding: 4px;
  }
  .stack table textarea {
    min-height: 34px;
    padding: 5px 8px;
    resize: vertical;
    white-space: pre;
    display: block;
  }
  .stack .row input {
    max-width: 260px;
  }
  summary {
    margin-bottom: 8px;
  }
</style>
