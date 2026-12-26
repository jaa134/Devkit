<script setup lang="ts">
  import { vector, asJsx, mockRows } from "~~/lib/markup";
  import { formatCode } from "~~/lib/code";
  import { message, readableSize } from "~~/lib/browser";

  const { id } = defineProps<{ id: string }>();

  const input = ref(
    id === "mock"
      ? '{"id":"id","name":"name","email":"email","active":"boolean","role":["editor","reader"]}'
      : id === "jsx"
        ? '<label for="email" class="field">Email<input id="email" type="email" required></label>'
        : vector,
  );

  const count = ref(10);
  const regen = ref(0);
  const name = ref(id === "jsx" ? "Field" : "Icon");
  const target = ref(id === "jsx" ? "React" : "Vue");
  const component = computed(() => id === "component" || id === "jsx");
  const result = ref("");
  const error = ref("");
  const precision = ref(3);
  const busy = ref(false);

  const file = computed(() =>
    component.value
      ? name.value + (target.value === "Vue" ? ".vue" : ".jsx")
      : id === "mock"
        ? "records.json"
        : "optimized.svg",
  );

  const summary = computed(() => {
    const a = new Blob([input.value]).size,
      b = new Blob([result.value]).size;

    return (
      readableSize(a) +
      " → " +
      readableSize(b) +
      " · " +
      Math.round(Math.abs(1 - b / a) * 100) +
      "% " +
      (b <= a ? "smaller" : "larger")
    );
  });

  useIncoming(async (files) => (input.value = await files[0]!.text()));

  watch(
    [input, target, name, count, regen, precision],
    (_, __, cleanup) => {
      let stale = false;
      busy.value = true;
      result.value = "";
      error.value = "";

      const timer = setTimeout(async () => {
        try {
          if (!input.value.trim()) return;
          let text = "";

          if (id === "mock") text = JSON.stringify(mockRows(input.value, count.value), null, 2);
          else if (id === "optimize") {
            const { optimize } = await import("svgo/browser");
            text = optimize(input.value, { multipass: true, floatPrecision: precision.value }).data;
            if (!text.includes("<svg")) throw Error("Enter a complete SVG.");
          } else {
            if (!/^[A-Z]\w*$/.test(name.value)) throw Error("Use a component name starting with an uppercase letter.");
            if (id === "component" && !/<svg\b/i.test(input.value)) throw Error("Choose an SVG or paste its markup.");

            if (target.value === "Vue") {
              const doc = new DOMParser().parseFromString(input.value, "image/svg+xml");
              if (doc.documentElement.localName !== "svg") throw Error("Invalid SVG markup.");
              doc.querySelectorAll("script,foreignObject").forEach((el) => el.remove());
              for (const el of doc.querySelectorAll("*"))
                for (const a of el.attributes) if (/^on/i.test(a.name)) el.removeAttribute(a.name);
              text = "<template>\n  " + new XMLSerializer().serializeToString(doc.documentElement) + "\n</template>\n";
            } else {
              const jsx = asJsx(input.value);

              text = await formatCode(
                "export default function " + name.value + "() {return (" + jsx + ");}",
                "babel",
                2,
              );
            }
          }

          if (!stale) result.value = text;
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
</script>

<template>
  <div class="stack">
    <div
      v-if="component"
      class="fields"
    >
      <label>Component name<input v-model.trim="name" /></label>
      <label v-if="id === 'component'"
        >Framework<select v-model="target">
          <option>Vue</option>
          <option>React</option>
        </select></label
      >
    </div>
    <div
      v-if="id === 'mock'"
      class="fields"
    >
      <label
        >Records · {{ count
        }}<input
          v-model.number="count"
          type="range"
          min="1"
          max="500"
      /></label>
      <button
        class="btn"
        @click="regen++"
      >
        Regenerate
      </button>
    </div>
    <p
      v-if="id === 'mock'"
      class="note"
    >
      Use id, uuid, name, email, boolean, number, date, or an array of choices. Other values are copied literally.
    </p>
    <label v-if="id === 'optimize'"
      >Decimal precision · {{ precision
      }}<input
        v-model.number="precision"
        type="range"
        min="0"
        max="6"
    /></label>
    <div class="twin">
      <EditorBox
        v-model="input"
        :accept="id === 'jsx' ? '.html' : id === 'mock' ? '.json' : '.svg'"
      />
      <OutputBox
        :text="result"
        :file="file"
        :title="busy ? 'Processing…' : 'Output'"
      />
    </div>
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
    <template v-if="id === 'optimize' && result">
      <strong>{{ summary }}</strong>
      <div class="twin comparison">
        <div
          v-for="(image, i) in [input, result]"
          :key="i"
          class="stage checkers"
        >
          <img
            :src="'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(image)"
            :alt="i ? 'Optimized' : 'Original'"
          />
        </div>
      </div>
    </template>
    <p
      v-if="component"
      class="note"
    >
      Review generated markup before using it. Inline event handlers are omitted.
    </p>
  </div>
</template>

<style scoped>
  .stage {
    min-height: 136px;
  }
  .stage img {
    height: 120px;
  }
  .bench .twin.comparison {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  @container bench (max-width:680px) {
    .comparison .stage {
      min-height: 110px;
      padding: 8px;
    }
    .comparison .stage img {
      height: 90px;
    }
  }
</style>
