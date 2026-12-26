<script setup lang="ts">
  import { specificity } from "~~/lib/code/inspect";
  import { message } from "~~/lib/shared/files";

  const input = useTextInput(".card a:hover\n#app .link\n:where(nav) a\n:is(.card, #main) a");

  const result = computed(() => {
    try {
      return { selectors: specificity(input.value) };
    } catch (e) {
      return { error: message(e) };
    }
  });
</script>

<template>
  <div class="twin">
    <EditorBox
      v-model="input"
      title="Selectors · one per line"
      accept=".css,.txt"
      :problem="result.error"
    />
    <div class="stack">
      <template v-if="result.selectors">
        <strong
          >{{ result.selectors[0]?.selector || "Enter a selector" }} {{ result.selectors.length ? "wins" : "" }}</strong
        >
        <div
          tabindex="0"
          class="scroll"
        >
          <table>
            <thead>
              <tr>
                <th>Selector</th>
                <th>IDs</th>
                <th>Classes</th>
                <th>Types</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="s in result.selectors"
                :key="s.index"
              >
                <td>
                  <code>{{ s.selector }}</code>
                </td>
                <td>{{ s.score.a }}</td>
                <td>{{ s.score.b }}</td>
                <td>{{ s.score.c }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="note">
          Read left to right. The first higher count wins. With equal weight, the later selector wins. This assumes
          matching rules in the same layer, scope, origin and importance.
        </p>
        <p class="note">
          Attributes and pseudo-classes count as classes. Pseudo-elements count as types. :where() adds zero weight.
        </p>
      </template>
    </div>
  </div>
</template>

<style scoped>
  .stack {
    overflow-wrap: anywhere;
  }
  td code {
    overflow-wrap: anywhere;
  }
</style>
