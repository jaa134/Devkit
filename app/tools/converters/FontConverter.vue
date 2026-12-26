<script setup lang="ts">
  import { download, message, readableSize } from "~~/lib/shared/files";
  // The package export map does not include the WOFF2 binary.
  import wasmUrl from "~~/node_modules/fonteditor-core/woff2/woff2.wasm?url";

  const file = shallowRef<File>();
  const format = ref("woff2");
  const error = ref("");
  const busy = ref(false);
  const result = shallowRef<Blob>();
  const name = ref("");
  const description = ref("");

  function open(input: File) {
    file.value = input;
    result.value = undefined;
    error.value = "";
    format.value = input.name.endsWith(".woff2") ? "raw" : "woff2";
  }

  useIncoming((files) => open(files[0]!));

  async function convert() {
    if (!file.value) return;
    const input = file.value;
    error.value = "";
    result.value = undefined;
    busy.value = true;

    try {
      const [{ default: core }, pako] = await Promise.all([import("fonteditor-core"), import("pako")]);
      const data = await input.arrayBuffer();
      const signature = new DataView(data).getUint32(0);
      if (![0x774f4646, 0x774f4632, 0x4f54544f, 65536].includes(signature))
        throw Error("Choose a single TTF, OTF, WOFF, or WOFF2 file.");
      if (signature === 0x774f4632 || format.value === "woff2") await core.woff2.init(wasmUrl);
      let raw = data;
      if (signature === 0x774f4632) raw = new Uint8Array(core.woff2.decode(data)).buffer;
      if (signature === 0x774f4646)
        raw = core.woff2ttf(data, { inflate: (d) => Array.from(pako.inflate(new Uint8Array(d))) });
      const sfnt = new DataView(raw).getUint32(0);
      if (![65536, 0x4f54544f].includes(sfnt)) throw Error("Unsupported font outline or collection.");
      const kind = sfnt === 65536 ? "ttf" : "otf";
      const ext = format.value === "raw" ? kind : format.value;
      let bytes = raw;
      if (ext === "woff")
        bytes = core.ttf2woff(raw, {
          metadata: undefined,
          deflate: (d) => Array.from(pako.deflate(new Uint8Array(d))),
        });
      if (ext === "woff2") bytes = new Uint8Array(core.woff2.encode(raw)).buffer;
      if (!bytes.byteLength) throw Error("This font could not be converted.");
      if (input !== file.value) return;
      description.value = kind.toUpperCase() + " outlines · " + readableSize(bytes.byteLength);
      name.value = input.name.replace(/\.[^.]+$/, "") + "." + ext;
      result.value = new Blob([bytes], { type: "font/" + ext });
    } catch (e) {
      error.value = message(e);
    } finally {
      busy.value = false;
    }
  }
</script>

<template>
  <div class="stack">
    <FileDrop
      title="Choose or drop a font"
      accept=".ttf,.otf,.woff,.woff2"
      :compact="!!file"
      @file="open"
    />
    <p
      v-if="file"
      class="note"
    >
      {{ file.name }} · {{ readableSize(file.size) }}
    </p>
    <label
      >Output format<select
        v-model="format"
        :disabled="busy"
        @change="result = undefined"
      >
        <option value="woff2">WOFF2</option>
        <option value="woff">WOFF</option>
        <option value="raw">Original outlines · TTF or OTF</option>
      </select></label
    >
    <p class="note">
      Repackages fonts without redrawing glyphs. The original outline format determines whether extraction produces TTF
      or OTF.
    </p>
    <div class="row">
      <button
        class="btn primary"
        :disabled="!file || busy"
        @click="convert"
      >
        {{ busy ? "Converting…" : "Convert font" }}
      </button>
      <button
        v-if="result"
        class="btn"
        @click="download(result, name)"
      >
        Download {{ name }}
      </button>
      <span
        v-if="result"
        class="note"
        >{{ description }}</span
      >
    </div>
    <p
      v-if="error"
      class="error"
    >
      {{ error }}
    </p>
  </div>
</template>
