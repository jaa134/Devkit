<script setup lang="ts">
  import { contrast } from "~~/lib/colors";
  import { swatchValues } from "~~/lib/shared/transfer";

  const colors = ref(["#11141C", "#374051", "#A99BFF", "#70DBB9", "#F5F7FC"]);
  const goal = ref(4.5);
  const pair = ref([0, 2]);
  const rows = computed(() => colors.value.map((fg) => colors.value.map((bg) => contrast(fg, bg).ratio)));
  const selected = computed(() => pair.value.map((index) => colors.value[index]!));
  const current = computed(() => contrast(selected.value[0]!, selected.value[1]!).ratio);

  const passed = computed(() =>
    rows.value.reduce((count, row, i) => count + row.slice(i + 1).filter((value) => value >= goal.value).length, 0),
  );

  const report = computed(() =>
    [["Foreground", ...colors.value], ...rows.value.map((row, i) => [colors.value[i], ...row.map(score)])]
      .map((row) => row.join(","))
      .join("\n"),
  );

  function score(value: number) {
    return (Math.floor(value * 100) / 100).toFixed(2);
  }

  function remove(n: number) {
    colors.value.splice(n, 1);
    pair.value = [0, 1];
  }

  useIncoming(async ([file]) => {
    const values = swatchValues(await file!.text());
    if (values.length < 2) return;
    colors.value = values.slice(0, 12);
    pair.value = [0, 1];
  });
</script>

<template>
  <div class="split">
    <div class="stack">
      <label
        >Contrast target<select v-model.number="goal">
          <option :value="4.5">AA · 4.5 to 1</option>
          <option :value="3">AA large · 3 to 1</option>
          <option :value="7">AAA · 7 to 1</option>
        </select>
      </label>
      <div class="palette">
        <div
          v-for="(_, i) in colors"
          :key="i"
          class="row"
        >
          <span
            class="index"
            aria-hidden="true"
            >{{ i + 1 }}</span
          >
          <ColorField
            v-model="colors[i]!"
            :label="'Color ' + (i + 1)"
          />
          <button
            class="btn"
            :aria-label="'Remove color ' + (i + 1)"
            :disabled="colors.length <= 2"
            @click="remove(i)"
          >
            −
          </button>
        </div>
      </div>
      <button
        class="btn"
        :disabled="colors.length >= 12"
        @click="colors.push('#FFFFFF')"
      >
        Add color
      </button>
    </div>
    <div class="stack">
      <div class="row apart">
        <strong>{{ passed }} of {{ (colors.length * (colors.length - 1)) / 2 }} pairs pass</strong>
        <CopyButton
          :text="report"
          label="Copy CSV"
        />
      </div>
      <div
        class="scroll"
        tabindex="0"
        role="region"
        aria-label="Contrast ratios"
      >
        <table>
          <thead>
            <tr>
              <th scope="col">Text</th>
              <th
                v-for="(color, n) in colors"
                :key="n"
                scope="col"
              >
                <i :style="{ background: color }" />{{ n + 1 }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(row, i) in rows"
              :key="i"
            >
              <th scope="row"><i :style="{ background: colors[i] }" />{{ i + 1 }}</th>
              <td
                v-for="(value, j) in row"
                :key="j"
              >
                <button
                  v-if="i !== j"
                  :aria-pressed="pair[0] === i && pair[1] === j"
                  :class="{ pass: value >= goal }"
                  :aria-label="
                    'Text ' + (i + 1) + ' on ' + (j + 1) + ' · ' + score(value) + (value >= goal ? ' pass' : ' fail')
                  "
                  @click="pair = [i, j]"
                >
                  {{ score(value) }} {{ value >= goal ? "✓" : "×" }}
                </button>
                <span v-else>—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div
        class="pair"
        :style="{ color: selected[0], background: selected[1] }"
      >
        Readable by design
      </div>
      <div
        class="row apart"
        role="status"
      >
        <span class="note">{{ selected[0] }} on {{ selected[1] }}</span>
        <strong>{{ score(current) }} to 1 · {{ current >= goal ? "Pass" : "Fail" }}</strong>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .palette {
    display: grid;
    gap: 10px;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 185px), 1fr));
  }
  .palette .row {
    align-items: end;
    flex-wrap: nowrap;
  }
  .color-field {
    min-width: 0;
    flex: 1;
  }
  .palette .btn {
    min-height: 34px;
  }
  .pair {
    border-radius: 9px;
    overflow: hidden;
    display: grid;
    place-items: center;
    min-height: 112px;
    padding: 18px;
    font: 650 23px var(--display);
    text-align: center;
  }
  table :is(th, td) {
    text-align: center;
    white-space: nowrap;
    padding: 5px;
  }
  i {
    display: inline-block;
    border-radius: 4px;
    width: 17px;
    height: 17px;
    vertical-align: middle;
    margin-right: 4px;
    border: 1px solid #ffffff30;
  }
  td button {
    color: var(--bad);
    padding: 7px;
    border-radius: 6px;
    font: 12px var(--mono);
    background: color-mix(in srgb, currentColor 7%, var(--bg));
  }
  td button.pass {
    color: var(--good);
  }
  td button[aria-pressed="true"] {
    box-shadow: inset 0 0 0 1px var(--accent);
  }
  .index {
    display: none;
  }
  @container bench (max-width:680px) {
    .palette {
      gap: 6px;
    }
    .palette .row {
      align-items: center;
    }
    .palette :deep(.color-field label) {
      font-size: 0;
      gap: 0;
    }
    .index {
      display: block;
      min-width: 1.5em;
      font: 12px var(--mono);
      color: var(--quiet);
    }
    .palette .btn {
      min-width: 34px;
    }
    .scroll table :is(th, td) {
      font-size: 11px;
      padding: 3px 2px;
    }
    td button {
      font: 11px var(--mono);
      padding: 7px 3px;
      margin: auto;
    }
    i {
      width: 13px;
      height: 13px;
    }
    .pair {
      min-height: 70px;
      font-size: 19px;
    }
  }
</style>
