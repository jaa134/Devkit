<script setup lang="ts">
  import { roles } from "aria-query";
  import { escaped, sitemap, webURL, headings } from "~~/lib/web";
  import { message } from "~~/lib/browser";

  const { id } = defineProps<{ id: string }>();

  const input = ref(
    id === "sitemap"
      ? "https://example.com/\nhttps://example.com/tools"
      : id === "headings"
        ? "<h1>Devkit</h1>\n<h2>Tools</h2>\n<h3>Image tools</h3>\n<h2>Resources</h2>"
        : "",
  );

  const title = ref("Devkit · Frontend Toolkit");
  const description = ref("A collection of browser-based tools for images, colors, CSS, code, and data.");
  const url = ref("https://example.com/");
  const img = ref("https://example.com/social-preview.png");
  const imageAlt = ref("Devkit tools on desktop");
  const preview = ref("/social-preview.png");
  const noindex = ref(false);
  const allow = ref("/");
  const block = ref("/drafts/");
  const agent = ref("*");
  const mapUrl = ref("https://example.com/sitemap.xml");
  const levels = computed(() => (id === "headings" ? headings(input.value) : []));
  const roleEntries = roles.entries().filter(([, r]) => !r.abstract);

  const roleList = computed(() =>
    roleEntries.filter(([key, r]) =>
      [key, ...Object.keys(r.props)].join(" ").includes(input.value.trim().toLowerCase()),
    ),
  );

  const details = ref("button");

  const current = computed(
    () =>
      roleEntries.find(([k]) => k === details.value)?.[1] as (typeof roleEntries)[number][1] & {
        accessibleNameRequired: boolean;
        nameFrom: string[];
      },
  );

  watch(roleList, (rows) => {
    if (rows[0] && !rows.some(([key]) => key === details.value)) details.value = rows[0][0];
  });

  function markup() {
    if (id === "sitemap") return sitemap(input.value);

    if (id === "robots") {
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

  const output = computed(() => {
    try {
      return { text: markup() };
    } catch (e) {
      return { error: message(e) };
    }
  });

  function imageFile(file: File) {
    if (preview.value.startsWith("blob:")) URL.revokeObjectURL(preview.value);
    preview.value = URL.createObjectURL(file);
  }

  onUnmounted(() => {
    if (preview.value.startsWith("blob:")) URL.revokeObjectURL(preview.value);
  });

  useIncoming(async (files) => (input.value = await files[0]!.text()));
</script>

<template>
  <div
    v-if="id === 'aria'"
    class="split"
  >
    <div class="stack">
      <label
        >Find a role or property<input
          v-model="input"
          type="search"
          placeholder="button, aria-checked…"
      /></label>
      <div
        tabindex="0"
        class="scroll roles"
      >
        <button
          v-for="[key] in roleList"
          :key="key"
          :class="{ chosen: key === details }"
          @click="details = key"
        >
          {{ key }}
        </button>
      </div>
    </div>
    <div
      v-if="roleList.length"
      class="stack"
    >
      <div class="row apart">
        <h2>{{ details }}</h2>
        <CopyButton
          :text="'role=&quot;' + details + '&quot;'"
          label="Copy role"
        />
      </div>
      <p>
        Accessible name {{ current.accessibleNameRequired ? "required" : "optional" }} ·
        {{ current.nameFrom.join(", ") }}
      </p>
      <strong>Required properties</strong>
      <code>{{ Object.keys(current.requiredProps).join(", ") || "None" }}</code>
      <strong>Supported properties</strong>
      <div class="row">
        <code
          v-for="key in Object.keys(current.props)"
          :key="key"
          class="tag"
          >{{ key }}</code
        >
      </div>
      <p class="note">Prefer a native HTML element when one provides the right semantics and behavior.</p>
      <a
        target="_blank"
        rel="noreferrer"
        :href="'https://www.w3.org/TR/wai-aria-1.2/#' + details"
        >WAI-ARIA specification ↗</a
      >
    </div>
    <p v-else>No matches.</p>
  </div>
  <div
    v-else-if="id === 'headings'"
    class="twin"
  >
    <EditorBox
      v-model="input"
      title="HTML"
      accept=".html,.htm"
    />
    <div class="stack">
      <strong>Outline · {{ levels.length }} headings</strong>
      <p
        v-if="!levels.some((h) => h.level === 1)"
        class="error"
      >
        No H1 found.
      </p>
      <div
        v-for="(h, i) in levels"
        :key="i"
        class="outline"
        :style="{ paddingLeft: (h.level - 1) * 12 + 'px' }"
      >
        <span class="tag">H{{ h.level }}</span> {{ h.label || "—" }}
        <p
          v-for="issue in h.issues"
          :key="issue"
          class="error"
        >
          {{ issue }}
        </p>
      </div>
    </div>
  </div>
  <div
    v-else
    class="twin"
  >
    <EditorBox
      v-if="id === 'sitemap'"
      v-model="input"
      title="One URL per line"
      accept=".txt"
    />
    <div
      v-else-if="id === 'robots'"
      class="stack"
    >
      <label>User agent<input v-model="agent" /></label>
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
      /></label>
      <p class="note">Crawler rules are public. They do not enforce access control.</p>
    </div>
    <div
      v-else
      class="stack meta-fields"
    >
      <label>Page title · {{ title.length }} characters<input v-model="title" /></label>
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
      /></label>
      <label
        v-if="id === 'meta'"
        class="inline"
        ><input
          v-model="noindex"
          type="checkbox"
        />Request no indexing or link following</label
      >
      <template v-else>
        <label
          >Published image URL<input
            v-model="img"
            type="url"
        /></label>
        <label>Image description<input v-model="imageAlt" /></label>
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
      <div
        v-if="id === 'og' || id === 'meta'"
        class="result"
      >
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
      <p
        v-if="output.error"
        class="error"
      >
        {{ output.error }}
      </p>
      <OutputBox
        v-else
        :title="id === 'robots' ? 'robots.txt' : id === 'sitemap' ? 'sitemap.xml' : 'HTML tags'"
        :text="output.text || ''"
        :file="id === 'robots' ? 'robots.txt' : id === 'sitemap' ? 'sitemap.xml' : 'meta.html'"
        small
      />
    </div>
  </div>
</template>

<style scoped>
  .roles button {
    font-size: 13px;
    width: 100%;
    padding: 7px 9px;
    border-radius: 6px;
  }
  .roles button:hover,
  .roles .chosen {
    background: var(--tint);
    color: var(--accent);
  }
  .tag {
    background: var(--bg);
    padding: 4px 7px;
    border-radius: 4px;
  }
  .outline {
    padding-block: 7px;
    border-bottom: 1px solid var(--line);
    overflow-wrap: anywhere;
  }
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
    .bench .scroll.roles {
      max-height: 162px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(134px, 100%), 1fr));
      gap: 4px;
    }
    .roles button {
      overflow-wrap: anywhere;
    }
    .meta-fields .tiny {
      min-height: 72px;
    }
  }
</style>
