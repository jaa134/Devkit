<script setup lang="ts">
  const props = defineProps<{ text: string; area?: HTMLTextAreaElement }>();
  const { wrap } = useWorkspace().editors;

  const offset = ref(0),
    width = ref(0);

  const lines = computed(() => props.text.split(/\r?\n/));

  watch(
    () => props.area,
    (area, _, cleanup) => {
      if (!area) return;

      function update() {
        offset.value = area!.scrollTop;
        width.value = area!.clientWidth;
      }

      const observer = new ResizeObserver(update);
      observer.observe(area);
      area.addEventListener("scroll", update);
      update();

      cleanup(() => {
        observer.disconnect();
        area.removeEventListener("scroll", update);
      });
    },
    { immediate: true },
  );
</script>

<template>
  <div
    class="gutter"
    aria-hidden="true"
  >
    <div
      class="mirror"
      :style="{ width: width + 'px', transform: 'translateY(-' + offset + 'px)' }"
    >
      <div
        v-for="(line, i) in lines"
        :key="i"
        class="mirror-line"
        :data-num="i + 1"
      >
        {{ wrap ? line : "" }}
      </div>
    </div>
  </div>
</template>

<style scoped>
  .gutter {
    position: absolute;
    inset: 1px;
    overflow: hidden;
    pointer-events: none;
    user-select: none;
    border-radius: 8px;
  }
  .mirror {
    font: var(--editor-font)/1.55 var(--mono);
    padding: 12px 12px 12px 56px;
    tab-size: var(--editor-indent);
    white-space: pre-wrap;
    overflow-wrap: break-word;
    color: transparent;
  }
  .mirror-line {
    position: relative;
    min-height: 1.55em;
  }
  .mirror-line:before {
    content: attr(data-num);
    position: absolute;
    right: calc(100% + 10px);
    padding-right: 8px;
    color: var(--quiet);
    text-align: right;
    border-right: 1px solid var(--line);
    font-size: 0.9em;
    line-height: calc(var(--editor-font) * 1.55);
    height: 100%;
  }
</style>
