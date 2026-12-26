<script setup lang="ts">
  import { webURL } from "~~/lib/web";

  const allow = ref("/");
  const block = ref("/drafts/");
  const agent = ref("*");
  const mapUrl = ref("https://example.com/sitemap.xml");

  function markup() {
    const rules = (name: string, lines: string) =>
      lines
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => name + ": " + x);

    return [
      "User-agent: " + (agent.value.trim() || "*"),
      ...rules("Allow", allow.value),
      ...rules("Disallow", block.value),
      ...(mapUrl.value ? ["", "Sitemap: " + webURL(mapUrl.value).href] : []),
    ].join("\n");
  }
</script>

<template>
  <div class="twin">
    <div class="stack">
      <label>User agent<input v-model="agent" /> </label>
      <label
        >Allow paths · one per line<textarea
          v-model="allow"
          class="tiny"
        />
      </label>
      <label
        >Disallow paths · one per line<textarea
          v-model="block"
          class="tiny"
        />
      </label>
      <label
        >Sitemap URL<input
          v-model="mapUrl"
          type="url"
        />
      </label>
      <p class="note">Crawler rules are public. They do not enforce access control.</p>
    </div>
    <div class="stack">
      <SeoOutput
        :render="markup"
        title="robots.txt"
        file="robots.txt"
      />
    </div>
  </div>
</template>

<style scoped>
  @container bench (max-width:680px) {
    .meta-fields .tiny {
      min-height: 72px;
    }
  }
</style>
