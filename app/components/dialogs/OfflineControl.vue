<script setup lang="ts">
  import { message } from "~~/lib/shared/files";

  const enabled = ref(false);
  const busy = ref(false);
  const error = ref("");
  const possible = ref(false);

  async function toggle() {
    busy.value = true;
    error.value = "";

    try {
      if (enabled.value) {
        const registration = await navigator.serviceWorker.getRegistration("/");
        if (registration?.active?.scriptURL === location.origin + "/sw.js") await registration.unregister();
        for (const key of await caches.keys()) if (key.startsWith("devkit-static-")) await caches.delete(key);
        enabled.value = false;
      } else {
        const registration = await navigator.serviceWorker.register("/sw.js");
        const worker = registration.installing || registration.waiting || registration.active;
        if (!worker) throw Error("No worker available.");
        if (worker.state !== "activated")
          await new Promise<void>((resolve, reject) => {
            worker.onstatechange = () => {
              if (worker.state === "activated") resolve();
              if (worker.state === "redundant")
                reject(Error("Offline files could not be saved. Check connectivity and available storage."));
            };
          });
        enabled.value = true;
      }
    } catch (e) {
      error.value = message(e);
    } finally {
      busy.value = false;
    }
  }

  onMounted(async () => {
    possible.value = !import.meta.dev && "serviceWorker" in navigator && "caches" in window;

    if (possible.value) {
      try {
        enabled.value =
          (await navigator.serviceWorker.getRegistration("/"))?.active?.scriptURL === location.origin + "/sw.js";
      } catch (e) {
        error.value = message(e);
      }
    }
  });
</script>

<template>
  <div class="preferences stack">
    <strong>Offline access</strong>
    <p class="note">
      {{
        possible
          ? "Save the built-in tools, fonts, and reference data on this device. External links still require a connection."
          : "Use a secure connection or localhost with a production build to enable offline access."
      }}
    </p>
    <button
      v-if="possible"
      class="btn"
      :disabled="busy"
      @click="toggle"
    >
      {{ busy ? "Updating offline files…" : enabled ? "Remove offline copy" : "Enable offline access" }}
    </button>
    <p
      v-if="error"
      class="error"
    >
      {{ error }}
    </p>
  </div>
</template>
