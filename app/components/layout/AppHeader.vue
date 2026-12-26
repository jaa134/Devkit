<script setup lang="ts">
  import { Menu, Search, X, Bookmark, LayoutGrid, BookOpen } from "@lucide/vue";

  const { menu, input, query, searchKey, clearSearch, shortcut, isResources, go } = useLibrary();
  const { dialog: workspaceDialog } = useWorkspace().snippets;

  function resetSearch() {
    clearSearch();
    input.value?.focus();
  }
</script>

<template>
  <header>
    <div class="header-wrap">
      <button
        class="mobile-menu icon-button"
        aria-label="Open menu"
        @click="menu = true"
      >
        <Menu />
      </button>
      <div class="searchbox">
        <Search :size="19" />
        <input
          ref="input"
          v-model="query"
          aria-label="Search tools and resources"
          placeholder="Search tools..."
          @keydown="searchKey"
        />
        <button
          v-if="query"
          aria-label="Clear search"
          class="icon-button"
          @click="resetSearch"
        >
          <X :size="17" /></button
        ><kbd v-else>{{ shortcut }}</kbd>
      </div>
      <div class="header-actions">
        <button
          class="resources-button"
          aria-label="Saved workspace"
          title="Saved snippets, palettes and offline access"
          @click="workspaceDialog?.showModal()"
        >
          <Bookmark :size="17" /><span>Saved</span>
        </button>
        <button
          class="resources-button"
          :class="{ selected: isResources }"
          :aria-label="isResources ? 'Back to tools' : 'Resources'"
          @click="go(isResources ? 'all' : 'resources')"
        >
          <LayoutGrid
            v-if="isResources"
            :size="18"
          /><BookOpen
            v-else
            :size="18"
          /><span>{{ isResources ? "All tools" : "Resources" }}</span>
        </button>
      </div>
    </div>
  </header>
</template>
