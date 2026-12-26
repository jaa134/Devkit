<script setup lang="ts">
  import { vector, reactComponent } from "~~/lib/code/markup";

  const input = useTextInput(vector);
  const name = ref("Icon");
  const target = ref("Vue");
  const file = computed(() => name.value + (target.value === "Vue" ? ".vue" : ".jsx"));

  const { error, result, busy } = usePreview(
    input,
    async () => {
      if (!/^[A-Z]\w*$/.test(name.value)) throw Error("Use a component name starting with an uppercase letter.");
      if (!/<svg\b/i.test(input.value)) throw Error("Choose an SVG or paste its markup.");

      if (target.value === "Vue") {
        const doc = new DOMParser().parseFromString(input.value, "image/svg+xml");
        if (doc.documentElement.localName !== "svg") throw Error("Invalid SVG markup.");
        doc.querySelectorAll("script,foreignObject").forEach((el) => el.remove());
        for (const el of doc.querySelectorAll("*"))
          for (const a of el.attributes) if (/^on/i.test(a.name)) el.removeAttribute(a.name);
        return "<template>\n  " + new XMLSerializer().serializeToString(doc.documentElement) + "\n</template>\n";
      }

      return reactComponent(input.value, name.value);
    },
    { dependencies: [target, name], delay: 140 },
  );
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label>Component name<input v-model.trim="name" /> </label>
      <label
        >Framework<select v-model="target">
          <option>Vue</option>
          <option>React</option>
        </select>
      </label>
    </div>
    <div class="twin">
      <EditorBox
        v-model="input"
        accept=".svg"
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
