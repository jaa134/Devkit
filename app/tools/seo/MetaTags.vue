<script setup lang="ts">
  import { webURL, escaped } from "~~/lib/web";

  const { id } = useToolPanel();
  const title = ref("Devkit · Frontend Toolkit");
  const description = ref("A collection of browser-based tools for images, colors, CSS, code, and data.");
  const url = ref("https://example.com/");
  const img = ref("https://example.com/social-preview.png");
  const imageAlt = ref("Devkit tools on desktop");
  const preview = ref("/social-preview.png");
  const noindex = ref(false);

  function markup() {
    const page = webURL(url.value);
    if (id === "meta")
      return [
        "<title>" + escaped(title.value) + "</title>",
        '<meta name="description" content="' + escaped(description.value) + '">',
        '<link rel="canonical" href="' + escaped(page.href) + '">',
        '<meta name="robots" content="' + (noindex.value ? "noindex, nofollow" : "index, follow") + '">',
      ].join("\n");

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
    <div class="stack meta-fields">
      <label>Page title · {{ title.length }} characters<input v-model="title" /> </label>
      <label
        >Description · {{ description.length }} characters<textarea
          v-model="description"
          class="tiny"
        />
      </label>
      <label
        >Page URL<input
          v-model="url"
          type="url"
        />
      </label>
      <label
        v-if="id === 'meta'"
        class="inline"
      >
        <input
          v-model="noindex"
          type="checkbox"
        />Request no indexing or link following</label
      >
      <template v-else>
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
      </template>
    </div>
    <div class="stack">
      <div class="result">
        <img
          v-if="id === 'og'"
          :src="preview"
          :alt="imageAlt"
        />
        <div>
          <small>{{ url }}</small>
          <h3>{{ title }}</h3>
          <p class="note">{{ description }}</p>
        </div>
      </div>
      <SeoOutput
        :render="markup"
        title="HTML tags"
        file="meta.html"
      />
    </div>
  </div>
</template>

<style scoped>
  .result {
    background: var(--bg);
    overflow: hidden;
    border-radius: 10px;
    border: 1px solid var(--line);
  }
  .result img {
    display: block;
    width: 100%;
    max-height: 225px;
    object-fit: cover;
  }
  .result div {
    padding: 13px;
    overflow-wrap: anywhere;
  }
  .result h3 {
    margin: 5px 0;
    font-size: 17px;
  }
  .result small {
    color: var(--quiet);
  }
  @container bench (max-width:680px) {
    .meta-fields .tiny {
      min-height: 72px;
    }
  }
</style>
