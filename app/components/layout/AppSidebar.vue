<script setup lang="ts">
  import { Layers, LayoutGrid, Star, History, SlidersHorizontal, X, Keyboard, ShieldCheck } from "@lucide/vue";
  import { latest, categories, categoryKeys, tools } from "~~/lib/catalog";
  import { pageTitle } from "~~/lib/catalog/library";

  const { page, searching, go, menu, favorites, dialog } = useLibrary();
  const { show } = useWorkspace();

  const primary = [
    { id: "all", icon: LayoutGrid },
    { id: "new", icon: Layers },
    { id: "favorites", icon: Star },
    { id: "recent", icon: History },
  ] as const;

  const counts = new Map(categoryKeys.map((key) => [key, tools.filter((t) => t.group === key).length]));

  function openShortcuts() {
    menu.value = false;
    dialog.value?.showModal();
  }

  function openSettings() {
    menu.value = false;
    show("settings");
  }
</script>

<template>
  <button
    v-if="menu"
    aria-label="Close navigation"
    class="scrim"
    @click="menu = false"
  />
  <aside :class="{ shown: menu }">
    <button
      class="brand"
      @click="go('all')"
    >
      <img
        src="/mark.svg"
        width="36"
        height="36"
        alt=""
      />Devkit
    </button>
    <button
      aria-label="Close menu"
      class="close-menu icon-button"
      @click="menu = false"
    >
      <X />
    </button>
    <nav aria-label="Tool categories">
      <button
        v-for="{ id, icon } in primary"
        :key="id"
        class="nav-link"
        :aria-current="page === id && !searching ? 'page' : undefined"
        @click="go(id)"
      >
        <component
          :is="icon"
          :size="19"
        />{{ pageTitle(id)
        }}<span
          v-if="id === 'new'"
          class="nav-count new-count"
          >{{ latest.size }}</span
        ><span
          v-else-if="id === 'favorites' && favorites.length"
          class="nav-count"
          >{{ favorites.length }}</span
        >
      </button>
      <div class="nav-label">Categories</div>
      <button
        v-for="id in categoryKeys"
        :key="id"
        class="nav-link"
        :aria-current="page === id && !searching ? 'page' : undefined"
        @click="go(id)"
      >
        <component
          :is="categories[id].icon"
          :size="19"
        />{{ pageTitle(id) }}<span class="nav-count">{{ counts.get(id) }}</span>
      </button>
    </nav>
    <div class="sidebar-bottom">
      <button
        class="nav-link"
        @click="openShortcuts"
      >
        <Keyboard :size="18" />Shortcuts<kbd>?</kbd>
      </button>
      <button
        class="nav-link"
        @click="openSettings"
      >
        <SlidersHorizontal :size="18" />Workspace
      </button>
      <div class="privacy"><ShieldCheck :size="18" />Runs locally</div>
    </div>
  </aside>
</template>
