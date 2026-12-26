<script setup lang="ts">
  import { ChevronRight } from "@lucide/vue";

  const props = defineProps<{
    value: unknown;
    label: string;
    path: string;
    depth: number;
    filter: string;
    all: boolean;
  }>();

  const expanded = ref(props.depth === 0 || props.all);

  watch(
    () => props.all,
    (v) => (expanded.value = v),
  );

  const compound = computed(() => props.value !== null && typeof props.value === "object");
  const children = computed(() => (compound.value ? Object.entries(props.value as Record<string, unknown>) : []));

  const matches = computed(
    () =>
      !props.filter ||
      props.label.toLowerCase().includes(props.filter) ||
      JSON.stringify(props.value).toLowerCase().includes(props.filter),
  );

  const visible = ref(100);
</script>

<template>
  <div
    v-if="matches"
    class="node"
  >
    <div class="line">
      <button
        v-if="compound"
        :aria-expanded="expanded || !!filter"
        @click="expanded = !expanded"
      >
        <ChevronRight
          :class="{ turned: expanded || filter }"
          :size="16"
        />{{ label }}
        <span>{{ Array.isArray(value) ? "[" + children.length + "]" : "{" + children.length + "}" }}</span>
      </button>
      <template v-else
        ><b>{{ label }}</b
        ><span>{{ JSON.stringify(value) }}</span></template
      >
      <div class="tools">
        <CopyButton
          v-if="!compound"
          label="Value"
          :text="typeof value === 'string' && value ? value : JSON.stringify(value)"
        />
        <CopyButton
          label="Path"
          :text="path"
        />
      </div>
    </div>
    <div
      v-if="compound && (expanded || filter)"
      class="branch"
    >
      <JsonTreeBranch
        v-for="[key, item] in children.slice(0, filter ? children.length : visible)"
        :key="key"
        :value="item"
        :label="key"
        :path="
          path +
          (Array.isArray(value)
            ? '[' + key + ']'
            : /^[a-z_$][\w$]*$/i.test(key)
              ? '.' + key
              : '[' + JSON.stringify(key) + ']')
        "
        :depth="depth + 1"
        :filter="filter"
        :all="all"
      />
      <button
        v-if="!filter && children.length > visible"
        class="btn"
        @click="visible += 100"
      >
        Show more
      </button>
    </div>
  </div>
</template>

<style scoped>
  .branch {
    margin-left: 9px;
    padding-left: 12px;
    border-left: 1px solid var(--line);
  }
  .line {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-block: 2px;
    min-width: max-content;
    font: 13px var(--mono);
  }
  .line button {
    min-height: 26px;
  }
  .line button,
  .line b {
    color: var(--accent);
    gap: 5px;
  }
  .line span {
    color: var(--good);
  }
  .turned {
    transform: rotate(90deg);
  }
  .tools {
    margin-left: auto;
    display: flex;
    gap: 6px;
  }
  .line .copy {
    font: 12px var(--display);
    min-height: 24px;
    color: var(--quiet);
    padding: 3px 7px;
  }
</style>
