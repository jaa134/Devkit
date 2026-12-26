<script setup lang="ts">
  import { specificity, variables, auditHtml } from "~~/lib/inspect";
  import { message } from "~~/lib/browser";

  const { id } = defineProps<{ id: string }>();

  const input = ref(
    id === "specificity"
      ? ".card a:hover\n#app .link\n:where(nav) a\n:is(.card, #main) a"
      : id === "variables"
        ? ":root {\n  --accent: #baabff;\n  --space: 8px;\n}\n.card {\n  --accent: teal;\n  color: var(--accent);\n  background: var(--surface);\n}"
        : '<main>\n  <h1>Account</h1>\n  <h3>Profile</h3>\n  <img src="avatar.png">\n  <input type="email">\n  <button></button>\n</main>',
  );

  const only = ref(false);

  const result = computed(() => {
    try {
      if (id === "variables") return { variables: variables(input.value) };
      if (id === "audit") return { issues: auditHtml(input.value) };
      return { selectors: specificity(input.value) };
    } catch (e) {
      return { error: message(e) };
    }
  });

  const rows = computed(() => result.value.variables?.filter((r) => !only.value || r.status !== "Used"));

  useIncoming(async (files) => {
    input.value = await files[0]!.text();
  });
</script>

<template>
  <div class="twin">
    <EditorBox
      v-model="input"
      :title="id === 'audit' ? 'HTML' : id === 'specificity' ? 'Selectors · one per line' : 'Stylesheet'"
      :accept="id === 'audit' ? '.html,.htm' : '.css,.txt'"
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
      <template v-else-if="rows">
        <div class="row apart">
          <strong>{{ rows.length }} variables</strong
          ><label class="inline"
            ><input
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
      <template v-else-if="result.issues">
        <div class="row apart">
          <strong>{{ result.issues.length }} findings</strong
          ><CopyButton
            :text="result.issues.map((i) => i.target + ' · ' + i.advice).join('\n')"
            label="Copy report"
          />
        </div>
        <div
          tabindex="0"
          class="scroll stack"
        >
          <div
            v-for="(i, n) in result.issues"
            :key="n"
            class="finding"
          >
            <code>{{ i.target }}</code>
            <p>{{ i.advice }}</p>
          </div>
        </div>
        <p class="note">
          Static checks cover text alternatives, controls, labels, heading order, frames, IDs and tab order. Verify
          contrast, focus and screen reader behavior on the rendered page.
        </p>
      </template>
    </div>
  </div>
</template>

<style scoped>
  .stack {
    overflow-wrap: anywhere;
  }
  .finding {
    padding: 10px 12px;
    border-left: 2px solid var(--accent);
    background: var(--bg);
    font-size: 13px;
  }
  .finding code {
    color: var(--accent);
  }
  .finding p {
    margin-top: 5px;
  }
  td code {
    overflow-wrap: anywhere;
  }
</style>
