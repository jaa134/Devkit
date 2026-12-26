<script setup lang="ts">
  import {
    ArrowLeft,
    Layers,
    LayoutGrid,
    SlidersHorizontal,
    Star,
    History,
    BookOpen,
    Keyboard,
    Search,
    X,
    Menu,
    ExternalLink,
    List,
    ShieldCheck,
    ChevronDown,
    Check,
    ArrowUpDown,
    SearchX,
    Bookmark,
  } from "@lucide/vue";
  import { latest, categories, categoryKeys, tools } from "~~/lib/catalog";

  const {
    favorites,
    layout,
    sort,
    sortOptions,
    openSort,
    menu,
    query,
    focusIndex,
    input,
    sortRef,
    dialog,
    content,
    shortcut,
    active,
    page,
    backPage,
    searching,
    isResources,
    list,
    links,
    pages,
    toggleStar,
    go,
    searchKey,
    clearSearch,
  } = useLibrary(closeSplit, () => {
    focus.value = false;
  });

  const {
    saved,
    dialog: workspaceDialog,
    partner,
    desk,
    primary: current,
  } = installWorkspace(go, () => active.value?.id);

  const { tabs, focus, fontSize, indent, wrap } = desk;
  const openTools = computed(() => tabs.value.map((id) => tools.find((t) => t.id === id)!));
  const sortedTools = [...tools].sort((a, b) => a.title.localeCompare(b.title, "en"));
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

  const combo = ref("P");
  const destination = ref("pretty");
  const choices = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  const ready = ref(false);
  onMounted(() => (ready.value = true));

  const primary = [
    { id: "all", icon: LayoutGrid },
    { id: "new", icon: Layers },
    { id: "favorites", icon: Star },
    { id: "recent", icon: History },
  ];

  const shortcuts = computed(() => [
    [shortcut.value, "Focus search"],
    ["Ctrl / ⌘ Shift P", "Workspace commands"],
    ["/", "Search outside an editor"],
    ["↑ ↓", "Move through results"],
    ["Enter", "Open selected result"],
    ["Esc", "Clear search, close split view, or go back"],
    ["?", "Show shortcuts"],
  ]);

  const counts = Object.fromEntries(categoryKeys.map((key) => [key, tools.filter((t) => t.group === key).length]));

  useHead(() => ({
    title: (active.value?.title || (page.value === "all" ? "Frontend Toolkit" : pages[page.value])) + " · Devkit",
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
          src="/favicon.svg"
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
          />{{ pages[id]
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
          />{{ pages[id] }}<span class="nav-count">{{ counts[id] }}</span>
        </button>
      </nav>
      <div class="sidebar-bottom">
        <button
          class="nav-link"
          @click="
            menu = false;
            dialog?.showModal();
          "
        >
          <Keyboard :size="18" />Shortcuts<kbd>?</kbd>
        </button>
        <button
          class="nav-link"
          @click="
            menu = false;
            desk.show('settings');
          "
        >
          <SlidersHorizontal :size="18" />Workspace
        </button>
        <div class="privacy"><ShieldCheck :size="18" />Runs locally</div>
      </div>
    </aside>
    <div class="shell">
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
              @click="
                clearSearch();
                input?.focus();
              "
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
      <main
        ref="content"
        tabindex="-1"
      >
        <DeskToolbar
          v-if="(active || tabs.length > 1) && !searching"
          ref="splitPicker"
          :active="active"
          :favorites="favorites"
          :back="pages[backPage]!"
          @back="go(backPage)"
          @close="closeSplit"
        />
        <div v-show="!searching && !!current">
          <KeepAlive
            v-for="tab in openTools"
            :key="tab.id"
          >
            <ToolPanes
              v-if="tab.id === current"
              :tool="tab"
              :second="partner"
              :ratio="desk.ratio.value"
              :starred="favorites.includes(tab.id)"
              @toggle="toggleStar(tab)"
              @close="closeSplit"
            />
          </KeepAlive>
        </div>
        <template v-if="!active || searching">
          <button
            v-if="isResources"
            class="back"
            @click="go('all')"
          >
            <ArrowLeft :size="16" />All tools
          </button>
          <div class="section-head">
            <h1>
              {{ searching ? "Search results" : pages[page]
              }}<span class="count">{{ list.length + links.length }}</span>
            </h1>
            <div
              v-if="list.length"
              class="controls"
            >
              <div
                v-if="page !== 'recent' || searching"
                ref="sortRef"
                class="sort"
              >
                <button
                  class="sort-trigger"
                  :aria-label="'Sort by ' + sortOptions[sort]"
                  :aria-expanded="openSort"
                  @click="openSort = !openSort"
                >
                  <ArrowUpDown :size="16" /><span>{{ sortOptions[sort] }}</span
                  ><ChevronDown :size="15" />
                </button>
                <div
                  v-if="openSort"
                  class="dropdown"
                >
                  <button
                    v-for="(option, i) in sortOptions"
                    :key="option"
                    @click="
                      sort = i;
                      openSort = false;
                    "
                  >
                    {{ option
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
          </div>
          <div
            v-if="list.length"
            class="cards"
            :class="layout"
          >
            <article
              v-for="(t, i) in list"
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
            v-else-if="!links.length"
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
          <template v-if="links.length">
            <h2
              v-if="searching"
              class="subhead"
            >
              Resources
            </h2>
            <p class="resource-note">These sites open in a new tab. Each has its own privacy policy.</p>
            <div class="cards resources">
              <a
                v-for="([title, desc, url, type], i) in links"
                :key="url"
                class="link-card"
                :class="{ focused: focusIndex === i + list.length }"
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
      </main>
    </div>
    <dialog
      ref="dialog"
      aria-label="Keyboard shortcuts"
      @click.self="dialog?.close()"
    >
      <div class="dialog-body">
        <div class="section-head">
          <h2>Keyboard shortcuts</h2>
          <button
            class="icon-button"
            aria-label="Close"
            @click="dialog?.close()"
          >
            <X :size="18" />
          </button>
        </div>
        <div
          v-for="[key, desc] in shortcuts"
          :key="key"
          class="shortcut"
        >
          {{ desc }}<kbd>{{ key }}</kbd>
        </div>
        <div class="preferences stack">
          <strong>Custom shortcuts</strong>
          <div class="fields">
            <label
              >Alt + Shift +<select v-model="combo">
                <option
                  v-for="ch in choices"
                  :key="ch"
                >
                  {{ ch }}
                </option>
              </select></label
            >
            <label
              >Open tool<select v-model="destination">
                <option
                  v-for="t in sortedTools"
                  :key="t.id"
                  :value="t.id"
                >
                  {{ t.title }}
                </option>
              </select></label
            >
          </div>
          <button
            class="btn"
            @click="saved.bindings[combo] = destination"
          >
            Assign shortcut
          </button>
          <div
            v-for="(id, key) in saved.bindings"
            :key="key"
            class="row apart"
          >
            <small>Alt + Shift + {{ key }} · {{ tools.find((t) => t.id === id)?.title }}</small
            ><button
              class="btn"
              @click="delete saved.bindings[key]"
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    </dialog>
    <WorkspacePanel />
    <DeskDialog />
  </div>
</template>
