<script setup lang="ts">
  const fonts = [
    "Outfit Variable",
    "DM Sans Variable",
    "system-ui",
    "Georgia",
    "Arial",
    "Verdana",
    "Times New Roman",
    "Courier New",
    "ui-monospace",
    "serif",
    "sans-serif",
  ];

  const heading = reactive({ family: fonts[0]!, size: 42, weight: 650, line: 1.1, tracking: -0.03 });
  const body = reactive({ family: fonts[1]!, size: 17, weight: 400, line: 1.6, tracking: 0 });

  const settings = [
    { title: "Heading", style: heading },
    { title: "Body", style: body },
  ];

  const title = ref("Build a better interface.");

  const paragraph = ref(
    "The best typography gets out of the way. Pair a distinctive heading with an easy reading rhythm, then adjust the scale and spacing together.",
  );

  function family(font: string) {
    return font.includes(" ") ? '"' + font + '"' : font;
  }

  function rules(s: typeof heading) {
    return {
      "font-family": family(s.family),
      "font-size": s.size + "px",
      "font-weight": s.weight,
      "line-height": s.line,
      "letter-spacing": s.tracking + "em",
    };
  }

  const css = computed(() =>
    settings
      .map(
        ({ title, style }) =>
          (title === "Heading" ? "h1" : "p") +
          " {\n" +
          Object.entries(rules(style))
            .map(([k, v]) => "  " + k + ": " + v + ";")
            .join("\n") +
          "\n}",
      )
      .join("\n\n"),
  );

  function swap() {
    [heading.family, body.family] = [body.family, heading.family];
  }
</script>

<template>
  <div class="stack">
    <div class="row apart">
      <span class="note">DM Sans and Outfit are bundled. Other families use fonts installed on this device.</span
      ><button
        class="btn"
        @click="swap"
      >
        Swap fonts
      </button>
    </div>
    <div class="twin">
      <div
        v-for="item in settings"
        :key="item.title"
        class="stack"
      >
        <label
          >{{ item.title }} font<select v-model="item.style.family">
            <option
              v-for="font in fonts"
              :key="font"
            >
              {{ font }}
            </option>
          </select></label
        >
        <div class="fields type-settings">
          <label
            v-for="field in ['size', 'weight', 'line', 'tracking'] as const"
            :key="field"
            >{{ { size: "Size (px)", weight: "Weight", line: "Line height", tracking: "Gap (em)" }[field]
            }}<input
              v-model.number="item.style[field]"
              type="number"
              :step="field === 'tracking' ? 0.01 : field === 'line' ? 0.1 : field === 'weight' ? 50 : 1"
              :min="field === 'tracking' ? -0.2 : field === 'line' ? 0.6 : 1"
              :max="field === 'weight' ? 1000 : field === 'size' ? 160 : 4"
          /></label>
        </div>
      </div>
    </div>
    <div class="paper">
      <div :style="rules(heading)">{{ title }}</div>
      <p :style="rules(body)">{{ paragraph }}</p>
    </div>
    <details>
      <summary>Customize sample text</summary>
      <div class="stack">
        <label>Heading text<input v-model="title" /></label
        ><label
          >Body text<textarea
            v-model="paragraph"
            class="tiny"
          />
        </label>
      </div>
    </details>
    <OutputBox
      title="Typography CSS"
      :text="css"
      small
      file="typography.css"
    />
  </div>
</template>

<style scoped>
  .paper {
    background: var(--bg);
    border-radius: 10px;
    padding: clamp(20px, 4cqw, 44px);
    overflow-wrap: anywhere;
    overflow: hidden;
  }
  .paper p {
    color: var(--ink);
    margin-top: 1em;
    max-width: 62ch;
  }
  .stack .fields.type-settings {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 94px), 1fr));
  }
  @container bench (max-width:680px) {
    .stack .fields.type-settings {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .paper {
      padding: 16px;
    }
  }
  @container bench (min-width: 310px) and (max-width:680px) {
    .stack .fields.type-settings {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 6px;
    }
    .type-settings label {
      font-size: 12px;
    }
  }
  details > div {
    margin-top: 10px;
  }
</style>
