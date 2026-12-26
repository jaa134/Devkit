<script setup lang="ts">
  import { highlight, suffix, type Language } from "~~/lib/code/pretty";
  import { readableSize } from "~~/lib/shared/files";
  import "highlight.js/styles/github-dark.css";

  const { result, outputLang, busy, label } = defineProps<{
    result: string;
    outputLang: Language;
    busy: boolean;
    label: string;
  }>();

  const colored = shallowRef<DocumentFragment>();

  const vTokens = (el: HTMLElement, { value }: { value: DocumentFragment }) => {
    el.replaceChildren(value.cloneNode(true));
  };

  const size = computed(() => readableSize(new Blob([result]).size));

  watch(
    () => [result, outputLang],
    async (_, __, cleanup) => {
      colored.value = undefined;
      if (!result || result.length >= 180000) return;
      let stale = false;

      cleanup(() => {
        stale = true;
      });

      try {
        const html = await highlight(result, outputLang);
        if (stale) return;
        const tokens = document.createElement("template");
        tokens.innerHTML = html;
        // Only accept text and span elements created by highlight.js.
        if (
          !tokens.content.querySelector(":not(span)") &&
          [...tokens.content.querySelectorAll("span")].every((node) =>
            node.getAttributeNames().every((a) => a === "class"),
          )
        )
          colored.value = tokens.content;
      } catch {
        // Keep the plain text output available when a language module cannot load.
      }
    },
    { immediate: true },
  );
</script>

<template>
  <div class="stack formatted">
    <div class="row apart">
      <strong>{{ outputLang }} · {{ size }}</strong>
      <OutputActions
        :text="result"
        :file="'formatted.' + suffix[outputLang]"
      />
    </div>
    <details open>
      <summary>{{ busy ? "Processing…" : label }}</summary>
      <!-- The highlighter escapes source text before adding its own token spans. -->
      <pre
        v-if="colored"
        v-tokens="colored"
        tabindex="0"
        class="code-block"
      />
      <pre
        v-else
        tabindex="0"
        class="code-block"
        >{{ result }}</pre>
    </details>
  </div>
</template>

<style scoped>
  .bench .formatted {
    gap: 8px;
  }
  .formatted details {
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: 9px;
  }
  .formatted summary {
    font-size: 12px;
    padding: 9px 14px;
    cursor: pointer;
    color: var(--quiet);
  }
  .formatted pre {
    border: none;
    border-top: 1px solid var(--line);
    border-radius: 0 0 9px 9px;
    min-height: 302px;
    max-height: 580px;
  }
  @container bench (max-width:680px) {
    .formatted pre {
      min-height: 132px;
    }
  }
</style>
