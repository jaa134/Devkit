<script setup lang="ts">
  import { ArrowUpDown, ChevronDown, Check, LayoutGrid, List } from "@lucide/vue";
  import { sortOptions } from "~~/lib/catalog/library";

  const { page, searching, sortRef, sort, openSort, layout } = useLibrary();
  const sortLabel = computed(() => sortOptions[sort.value]?.label);

  function selectSort(index: number) {
    sort.value = index;
    openSort.value = false;
  }
</script>

<template>
  <div class="controls">
    <div
      v-if="page !== 'recent' || searching"
      ref="sortRef"
      class="sort"
    >
      <button
        class="sort-trigger"
        :aria-label="'Sort by ' + sortLabel"
        :aria-expanded="openSort"
        @click="openSort = !openSort"
      >
        <ArrowUpDown :size="16" /><span>{{ sortLabel }}</span
        ><ChevronDown :size="15" />
      </button>
      <div
        v-if="openSort"
        class="dropdown"
      >
        <button
          v-for="({ label }, i) in sortOptions"
          :key="label"
          @click="selectSort(i)"
        >
          {{ label
          }}<Check
            v-if="i === sort"
            :size="16"
          />
        </button>
      </div>
    </div>
    <div class="switcher">
      <button
        v-for="name in ['grid', 'list']"
        :key="name"
        :class="{ on: layout === name }"
        :aria-label="name === 'grid' ? 'Grid view' : 'List view'"
        :aria-pressed="layout === name"
        @click="layout = name"
      >
        <LayoutGrid
          v-if="name === 'grid'"
          :size="17"
        /><List
          v-else
          :size="17"
        />
      </button>
    </div>
  </div>
</template>
