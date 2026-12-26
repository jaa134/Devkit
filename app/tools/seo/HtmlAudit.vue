<script setup lang="ts">
  import { auditHtml } from "~~/lib/code/inspect";
  import { message } from "~~/lib/shared/files";

  const input = useTextInput(
    '<main>\n  <h1>Account</h1>\n  <h3>Profile</h3>\n  <img src="avatar.png">\n  <input type="email">\n  <button></button>\n</main>',
  );

  const result = computed(() => {
    try {
      return { issues: auditHtml(input.value) };
    } catch (e) {
      return { error: message(e) };
    }
  });
</script>

<template>
  <div class="twin">
    <EditorBox
      v-model="input"
      title="HTML"
      accept=".html,.htm"
      :problem="result.error"
    />
    <div class="stack">
      <template v-if="result.issues">
        <div class="row apart">
          <strong>{{ result.issues.length }} findings</strong>
          <CopyButton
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
</style>
