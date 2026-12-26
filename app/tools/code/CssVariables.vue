<script setup lang="ts">
  import { variables } from "~~/lib/code/inspect";
  import { message } from "~~/lib/shared/files";

  const input = useTextInput(
    ":root {\n  --accent: #baabff;\n  --space: 8px;\n}\n.card {\n  --accent: teal;\n  color: var(--accent);\n  background: var(--surface);\n}",
  );

  const only = ref(false);

  const result = computed(() => {
    try {
      return { variables: variables(input.value) };
    } catch (e) {
      return { error: message(e) };
    }
  });

  const rows = computed(() => result.value.variables?.filter((r) => !only.value || r.status !== "Used"));
</script>

<template>
  <div class="twin">
    <EditorBox
      v-model="input"
      title="Stylesheet"
      accept=".css,.txt"
      :problem="result.error"
    />
    <div class="stack">
      <template v-if="rows">
        <div class="row apart">
          <strong>{{ rows.length }} variables</strong>
          <label class="inline">
            <input
              v-model="only"
              type="checkbox"
            />Issues only</label
          >
        </div>
        <div
          tabindex="0"
          class="scroll"
        >
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Uses</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="r in rows"
                :key="r.key"
              >
                <td>
                  <code>{{ r.key }}</code>
                  <p
                    v-for="(d, i) in r.definitions"
                    :key="i"
                    class="note"
                  >
                    {{ d }}
                  </p>
                </td>
                <td>{{ r.uses }}</td>
                <td>{{ r.status }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="note">
          Counts references in this stylesheet. Multiple definitions may be intentional overrides in different scopes.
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
