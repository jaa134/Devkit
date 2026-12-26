<script setup lang="ts">
  import { webURL, escaped } from "~~/lib/seo";

  const title = ref("Devkit · Frontend Toolkit");
  const description = ref("A collection of browser-based tools for images, colors, CSS, code, and data.");
  const url = ref("https://example.com/");
  const noindex = ref(false);

  function markup() {
    const page = webURL(url.value);

    return [
      "<title>" + escaped(title.value) + "</title>",
      '<meta name="description" content="' + escaped(description.value) + '">',
      '<link rel="canonical" href="' + escaped(page.href) + '">',
      '<meta name="robots" content="' + (noindex.value ? "noindex, nofollow" : "index, follow") + '">',
    ].join("\n");
  }
</script>

<template>
  <div class="twin">
    <PageMetadataFields
      v-model:title="title"
      v-model:description="description"
      v-model:url="url"
    >
      <label class="inline">
        <input
          v-model="noindex"
          type="checkbox"
        />Request no indexing or link following</label
      >
    </PageMetadataFields>
    <div class="stack">
      <PageLinkPreview
        :title="title"
        :url="url"
        :description="description"
      />
      <SeoOutput
        :render="markup"
        title="HTML tags"
        file="meta.html"
      />
    </div>
  </div>
</template>
