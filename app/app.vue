<script setup lang="ts">
  import { pageTitle } from "~~/lib/catalog/library";

  const { active, searching, favorites, page, backPage, go, toggleStar, content } = installLibrary(closeSplit, () => {
    focus.value = false;
  });

  const { partner, tabs, editors, mode, primary: current } = installWorkspace(go, () => active.value?.id);
  const { openTools, focus } = tabs;
  const { fontSize, indent, wrap } = editors;
  const splitPicker = ref<{ focus(): void }>();

  watch(partner, async (id) => {
    if (!id || !matchMedia("(max-width:930px)").matches) return;
    await nextTick();
    content.value?.querySelector(".tool-pane:nth-child(2)")?.scrollIntoView({ block: "start" });
  });

  function closeSplit() {
    if (!partner.value) return false;
    partner.value = "";

    nextTick(() => {
      splitPicker.value?.focus();
      if ((content.value?.getBoundingClientRect().top ?? 0) < 0) window.scrollTo(0, 0);
    });

    return true;
  }

  const ready = ref(false);
  onMounted(() => (ready.value = true));

  useHead(() => ({
    title: (active.value?.title || (page.value === "all" ? "Frontend Toolkit" : pageTitle(page.value))) + " · Devkit",
  }));
</script>

<template>
  <div
    class="app"
    :data-ready="ready"
    :class="{ 'focus-mode': focus && active && !searching, 'no-wrap': !wrap }"
    :style="{ '--editor-font': fontSize + 'px', '--editor-indent': indent }"
  >
    <a
      class="skip"
      href="#main"
      @click.prevent="content?.focus()"
      >Skip to content</a
    >
    <AppIntro />
    <AppSidebar />
    <div class="shell">
      <AppHeader />
      <main
        ref="content"
        tabindex="-1"
      >
        <WorkspaceToolbar
          v-if="(active || openTools.length > 1) && !searching"
          ref="splitPicker"
          :active="active"
          :favorites="favorites"
          :back="pageTitle(backPage)"
          @back="go(backPage)"
          @close="closeSplit"
        />
        <div v-show="!searching && !!current">
          <KeepAlive
            v-for="tab in openTools"
            :key="tab.id"
          >
            <WorkspacePanels
              v-if="tab.id === current"
              :tool="tab"
              :second="partner"
              :starred="favorites.includes(tab.id)"
              @toggle="toggleStar(tab)"
              @close="closeSplit"
            />
          </KeepAlive>
        </div>
        <ToolLibrary v-if="!active || searching" />
      </main>
    </div>
    <ShortcutDialog />
    <OpenWithDialog />
    <SavedItemsDialog />
    <WorkspaceSettingsDialog v-if="mode === 'settings'" />
    <CommandPaletteDialog
      v-else-if="mode"
      :key="mode"
    />
  </div>
</template>
