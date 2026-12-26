<script setup lang="ts">
  import { icons } from "@lucide/vue";

  const symbols = Object.entries(icons);

  const term = ref(""),
    selected = ref("ArrowUpRight"),
    color = ref("#b2a5ff"),
    inherit = ref(false);

  const size = ref(48),
    stroke = ref(2),
    page = ref(0);

  const preview = ref<HTMLElement>();
  const svg = ref("");
  const current = computed(() => symbols.find(([name]) => name === selected.value)![1]);

  const results = computed(() =>
    symbols.filter(([name]) => name.toLowerCase().includes(term.value.toLowerCase().replace(/[\s-]/g, ""))),
  );

  watch(term, () => (page.value = 0));

  watch(
    [selected, size, stroke, inherit, color, preview],
    () => {
      const element = preview.value?.querySelector("svg");
      if (!element) return;
      const copy = element.cloneNode(true) as SVGElement;
      copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      copy.setAttribute("width", String(size.value));
      copy.setAttribute("height", String(size.value));
      copy.setAttribute("stroke", inherit.value ? "currentColor" : color.value);
      copy.setAttribute("stroke-width", String(stroke.value));
      copy.removeAttribute("class");
      for (const attr of copy.getAttributeNames()) if (attr.startsWith("data-v-")) copy.removeAttribute(attr);
      svg.value = copy.outerHTML;
    },
    { flush: "post" },
  );
</script>

<template>
  <div class="twin">
    <div class="stack">
      <label
        >Search {{ symbols.length.toLocaleString("en") }} Lucide icons<input
          v-model="term"
          type="search"
          placeholder="Search by name…"
      /></label>
      <div class="symbols">
        <button
          v-for="[name, icon] in results.slice(page * 60, page * 60 + 60)"
          :key="name"
          class="btn"
          :aria-pressed="selected === name"
          :aria-label="name"
          :title="name"
          @click="selected = name"
        >
          <component
            :is="icon"
            :size="20"
          />
        </button>
      </div>
      <div class="row apart">
        <button
          class="btn"
          :disabled="page === 0"
          @click="page--"
        >
          Previous</button
        ><span class="note">{{
          results.length ? "Page " + (page + 1) + " of " + Math.ceil(results.length / 60) : "No matching icons"
        }}</span
        ><button
          class="btn"
          :disabled="(page + 1) * 60 >= results.length"
          @click="page++"
        >
          Next
        </button>
      </div>
    </div>
    <div class="stack">
      <div
        ref="preview"
        class="sample"
      >
        <component
          :is="current"
          :color="inherit ? 'currentColor' : color"
          :size="size"
          :stroke-width="stroke"
        />
      </div>
      <div class="row apart">
        <strong>{{ selected }}</strong><a
          class="note"
          href="/notices.txt"
          target="_blank"
          rel="noopener"
          >Lucide licenses</a
        >
      </div>
      <div class="fields">
        <label
          >Size · {{ size }} px<input
            v-model.number="size"
            type="range"
            min="12"
            max="160"
        /></label>
        <label
          >Stroke · {{ stroke
          }}<input
            v-model.number="stroke"
            type="range"
            min="0.5"
            max="4"
            step="0.25"
        /></label>
      </div>
      <div class="row apart">
        <ColorField
          v-model="color"
          label="Icon color"
        /><label class="inline"
          ><input
            v-model="inherit"
            type="checkbox"
          />Use currentColor</label
        >
      </div>
      <OutputBox
        small
        :text="svg"
        title="SVG"
        :file="selected + '.svg'"
      />
    </div>
  </div>
</template>

<style scoped>
  .symbols {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(45px, 1fr));
    gap: 6px;
    max-height: 420px;
    overflow: auto;
    padding: 3px;
  }
  .symbols .btn {
    height: 44px;
    background: var(--bg);
  }
  .symbols button[aria-pressed="true"] {
    color: var(--accent);
    border-color: var(--accent);
    background: var(--tint);
  }
  .sample {
    display: grid;
    place-items: center;
    height: 180px;
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: 9px;
  }
  .stack :deep(.code-block) {
    max-height: 135px;
  }
  @container bench (max-width:680px) {
    .symbols {
      max-height: 156px;
      grid-template-columns: repeat(auto-fill, minmax(38px, 1fr));
      gap: 5px;
    }
    .symbols .btn {
      height: 40px;
      padding: 4px;
    }
    .sample {
      height: clamp(96px, 32cqw, 132px);
      overflow: auto;
    }
  }
</style>
