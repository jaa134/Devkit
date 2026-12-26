<script setup lang="ts">
  import { webURL, escaped } from "~~/lib/seo";

  const title = ref("Devkit · Frontend Toolkit");
  const description = ref("A collection of browser-based tools for images, colors, CSS, code, and data.");
  const url = ref("https://example.com/");
  const img = ref("https://example.com/social-preview.png");
  const imageAlt = ref("Devkit tools on desktop");
  const preview = ref("/social-preview.png");

  function markup() {
    const page = webURL(url.value);

    const values = {
      "og:type": "website",
      "og:title": title.value,
      "og:description": description.value,
      "og:url": page.href,
      "og:image": img.value ? webURL(img.value).href : "",
      "og:image:alt": imageAlt.value,
      "twitter:card": "summary_large_image",
    };

    return Object.entries(values)
      .filter(([, value]) => value)
      .map(
        ([key, value]) =>
          "<meta " + (key.startsWith("og:") ? "property" : "name") + '="' + key + '" content="' + escaped(value) + '">',
      )
      .join("\n");
  }

  function imageFile(file: File) {
    if (preview.value.startsWith("blob:")) URL.revokeObjectURL(preview.value);
    preview.value = URL.createObjectURL(file);
  }

  onUnmounted(() => {
    if (preview.value.startsWith("blob:")) URL.revokeObjectURL(preview.value);
  });
</script>

<template>
  <div class="twin">
    <PageMetadataFields
      v-model:title="title"
      v-model:description="description"
      v-model:url="url"
    >
      <label
        >Published image URL<input
          v-model="img"
          type="url"
        />
      </label>
      <label>Image description<input v-model="imageAlt" /> </label>
      <FileDrop
        compact
        title="Choose local preview image"
        accept="image/*"
        @file="imageFile"
      />
      <p class="note">The preview uses a local image. The generated tags use the published URL.</p>
    </PageMetadataFields>
    <div class="stack">
      <PageLinkPreview
        :title="title"
        :url="url"
        :description="description"
      >
        <img
          :src="preview"
          :alt="imageAlt"
        />
      </PageLinkPreview>
      <SeoOutput
        :render="markup"
        title="HTML tags"
        file="meta.html"
      />
    </div>
  </div>
</template>
