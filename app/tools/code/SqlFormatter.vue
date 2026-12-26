<script setup lang="ts">
  import { samples } from "~~/lib/code/pretty";
  import { usePrettyFormat } from "./usePrettyFormat";

  const input = useTextInput(samples.SQL);

  const { spaces, compact, dialect, busy, error, result } = usePrettyFormat(input, "SQL");
</script>

<template>
  <div class="stack">
    <div class="fields">
      <SqlDialectSelect v-model="dialect" />
      <FormatOptions
        v-model:compact="compact"
        v-model:spaces="spaces"
      />
    </div>
    <div class="twin">
      <div class="stack">
        <EditorBox
          v-model="input"
          :problem="error"
          accept=".js,.jsx,.ts,.html,.xml,.css,.json,.gql,.graphql,.yaml,.yml,.sql,.txt"
        />
      </div>
      <FormattedCode
        :result="result"
        :busy="busy"
        output-lang="SQL"
        :label="compact ? 'Minified output' : 'Formatted output'"
      />
    </div>
  </div>
</template>
