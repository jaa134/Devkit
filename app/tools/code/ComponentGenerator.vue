<script setup lang="ts">
  import { vector, asJsx } from "~~/lib/code/markup";
  import { formatCode } from "~~/lib/code/format";
  import { usePreview } from "./usePreview";

  const { id } = useToolPanel();

  const input = useTextInput(
    id === "jsx" ? '<label for="email" class="field">Email<input id="email" type="email" required></label>' : vector,
  );

  const name = ref(id === "jsx" ? "Field" : "Icon");
  const target = ref(id === "jsx" ? "React" : "Vue");
  const file = computed(() => name.value + (target.value === "Vue" ? ".vue" : ".jsx"));

  const { error, result, busy } = usePreview(
    input,
    async () => {
      if (!/^[A-Z]\w*$/.test(name.value)) throw Error("Use a component name starting with an uppercase letter.");
      if (id === "component" && !/<svg\b/i.test(input.value)) throw Error("Choose an SVG or paste its markup.");

      if (target.value === "Vue") {
        const doc = new DOMParser().parseFromString(input.value, "image/svg+xml");
        if (doc.documentElement.localName !== "svg") throw Error("Invalid SVG markup.");
        doc.querySelectorAll("script,foreignObject").forEach((el) => el.remove());
        for (const el of doc.querySelectorAll("*"))
          for (const a of el.attributes) if (/^on/i.test(a.name)) el.removeAttribute(a.name);
        return "<template>\n  " + new XMLSerializer().serializeToString(doc.documentElement) + "\n</template>\n";
      }

      const jsx = asJsx(input.value);
      return await formatCode("export default function " + name.value + "() {return (" + jsx + ");}", "babel", 2);
    },
    { dependencies: [target, name], delay: 140 },
  );
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label>Component name<input v-model.trim="name" /> </label>
      <label v-if="id === 'component'"
        >Framework<select v-model="target">
          <option>Vue</option>
          <option>React</option>
        </select>
      </label>
    </div>
    <div class="twin">
      <EditorBox
        v-model="input"
        :accept="id === 'jsx' ? '.html' : '.svg'"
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
    <p class="note">Review generated markup before using it. Inline event handlers are omitted.</p>
  </div>
</template>
