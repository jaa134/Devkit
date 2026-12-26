<script setup lang="ts">
  import { gzip } from "fflate";
  import { message, readableSize } from "~~/lib/shared/files";

  type Item = { name: string; bytes: number; gzip: number };

  const items = shallowRef<Item[]>([]),
    error = ref(""),
    progress = ref(""),
    order = ref<"bytes" | "gzip">("gzip"),
    budget = ref(250);

  const rows = computed(() => [...items.value].sort((a, b) => b[order.value] - a[order.value]));

  const total = computed(() =>
    items.value.reduce((sum, i) => ({ bytes: sum.bytes + i.bytes, gzip: sum.gzip + i.gzip }), { bytes: 0, gzip: 0 }),
  );

  let version = 0;

  async function analyze(files: File[]) {
    const key = ++version;
    items.value = [];
    error.value = "";

    try {
      for (const [n, file] of files.entries()) {
        if (key !== version) return;
        progress.value = "Measuring " + (n + 1) + " / " + files.length;
        const bytes = new Uint8Array(await file.arrayBuffer());

        const compressed = await new Promise<number>((resolve, reject) =>
          gzip(bytes, { level: 6 }, (err, data) => (err ? reject(err) : resolve(data.length))),
        );

        if (key !== version) return;

        items.value = [
          ...items.value,
          { name: file.webkitRelativePath || file.name, bytes: file.size, gzip: compressed },
        ];
      }
    } catch (e) {
      if (key === version) error.value = message(e);
    } finally {
      if (key === version) progress.value = "";
    }
  }

  onUnmounted(() => version++);
  useIncoming(analyze);
</script>

<template>
  <div class="stack">
    <FileDrop
      multiple
      :compact="!!items.length"
      title="Select or drop build files"
      hint="Choose local JavaScript, CSS, fonts, or other assets."
      @files="analyze"
    />
    <p
      v-if="progress"
      class="note"
      role="status"
    >
      {{ progress }}
    </p>
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
    <div class="row apart">
      <label class="inline"
        >Rank by<select v-model="order">
          <option value="gzip">Gzip size</option>
          <option value="bytes">Raw size</option>
        </select></label
      >
      <label class="inline"
        >Gzip budget (KB)<input
          v-model.number="budget"
          style="max-width: 100px"
          type="number"
          min="1"
      /></label>
    </div>
    <template v-if="items.length">
      <div class="row apart">
        <strong
          >{{ items.length }} files · {{ readableSize(total.bytes) }} raw · {{ readableSize(total.gzip) }} gzip</strong
        ><span :style="{ color: total.gzip > budget * 1024 ? 'var(--bad)' : 'var(--good)' }"
          >{{ readableSize(Math.abs(total.gzip - budget * 1024)) }}
          {{ total.gzip > budget * 1024 ? "over" : "under" }} budget</span
        >
      </div>
      <div
        tabindex="0"
        class="scroll"
      >
        <table>
          <thead>
            <tr>
              <th>File</th>
              <th>Raw</th>
              <th>Gzip</th>
              <th>Share</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(r, i) in rows"
              :key="i"
            >
              <td>{{ r.name }}</td>
              <td>{{ readableSize(r.bytes) }}</td>
              <td>{{ readableSize(r.gzip) }}</td>
              <td>
                <meter
                  min="0"
                  :max="total[order] || 1"
                  :value="r[order]"
                />
                {{ ((100 * r[order]) / (total[order] || 1)).toFixed(1) }}%
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <OutputActions
        :text="JSON.stringify(rows, null, 2)"
        title="Size report"
        file="sizes.json"
      />
    </template>
    <p class="note">
      Gzip is measured separately for each file at level 6. Actual transfer size depends on your server. Select built
      files to measure what ships.
    </p>
  </div>
</template>

<style scoped>
  td:first-child {
    overflow-wrap: anywhere;
  }
  td:not(:first-child) {
    white-space: nowrap;
  }
  meter {
    width: 90px;
  }
</style>
