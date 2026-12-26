<script setup lang="ts">
  import { ArrowLeft, ExternalLink, SearchX, Star, History } from "@lucide/vue";
  import { pageTitle } from "~~/lib/library";

  const {
    results,
    page,
    backPage,
    searching,
    isResources,
    layout,
    focusIndex,
    favorites,
    go,
    toggleStar,
    clearSearch,
  } = useLibrary();
</script>

<template>
  <button
    v-if="isResources"
    class="back"
    @click="go('all')"
  >
    <ArrowLeft :size="16" />All tools
  </button>
  <div class="section-head">
    <h1>
      {{ searching ? "Search results" : pageTitle(page)
      }}<span class="count">{{ results.list.length + results.links.length }}</span>
    </h1>
    <LibraryControls v-if="results.list.length" />
  </div>
  <div
    v-if="results.list.length"
    class="cards"
    :class="layout"
  >
    <article
      v-for="(t, i) in results.list"
      :key="t.id"
      class="tool-card"
      :class="{ focused: focusIndex === i }"
    >
      <button
        class="open-tool"
        @click="go(t.id + '/' + backPage)"
      >
        <span
          class="tool-icon"
          :class="t.color"
          ><component
            :is="t.icon"
            :size="20"
            :stroke-width="1.7"
        /></span>
        <span class="card-copy"
          ><strong>{{ t.title }}</strong
          ><span>{{ t.description }}</span></span
        >
      </button>
      <StarButton
        :tool="t"
        :saved="favorites.includes(t.id)"
        @click="toggleStar(t)"
      />
    </article>
  </div>
  <div
    v-else-if="!results.links.length"
    class="empty"
  >
    <SearchX
      v-if="searching"
      :size="34"
    /><Star
      v-else-if="page === 'favorites'"
      :size="34"
    /><History
      v-else
      :size="34"
    />
    <h2>
      {{ searching ? "No matches" : page === "favorites" ? "No favorites yet" : "No recently used tools" }}
    </h2>
    <p>
      {{
        searching
          ? "Try another name, file type, or keyword."
          : page === "favorites"
            ? "Select the star on a tool to save it here."
            : "Tools you open will appear here."
      }}
    </p>
    <button
      class="btn"
      @click="searching ? clearSearch() : go('all')"
    >
      {{ searching ? "Clear search" : "Browse all tools" }}
    </button>
  </div>
  <template v-if="results.links.length">
    <h2
      v-if="searching"
      class="subhead"
    >
      Resources
    </h2>
    <p class="resource-note">These sites open in a new tab. Each has its own privacy policy.</p>
    <div class="cards resources">
      <a
        v-for="([title, desc, url, type], i) in results.links"
        :key="url"
        class="link-card"
        :class="{ focused: focusIndex === i + results.list.length }"
        :href="url"
        target="_blank"
        rel="noreferrer"
      >
        <div class="eyebrow">{{ type }}<ExternalLink :size="16" /></div>
        <h3>{{ title }}</h3>
        <p>{{ desc }}</p>
      </a>
    </div>
  </template>
</template>
