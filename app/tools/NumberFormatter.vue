<script setup lang="ts">
  const locale = ref("en-US"),
    value = ref("12345.678"),
    currency = ref("USD");

  const type = ref<"currency" | "decimal" | "percent" | "unit">("currency");
  const notation = ref<"standard" | "compact" | "scientific" | "engineering">("standard");
  const decimals = ref(2);
  const unit = ref("kilometer-per-hour");
  const grouping = ref(true);
  const locales = ["en-US", "en-GB", "fr-FR", "de-DE", "es-ES", "ja-JP", "hi-IN", "zh-CN", "ar-EG", "pt-BR"];

  const options = computed<Intl.NumberFormatOptions>(() => ({
    style: type.value,
    notation: notation.value,
    useGrouping: grouping.value,
    currency: type.value === "currency" ? currency.value.toUpperCase() : undefined,
    unit: type.value === "unit" ? unit.value : undefined,
    maximumFractionDigits: decimals.value,
  }));

  const result = computed(() => {
    const name = locale.value.trim(),
      number = Number(value.value);

    if (!value.value.trim() || !Number.isFinite(number)) return { error: "Enter a finite number." };

    try {
      if (!Intl.NumberFormat.supportedLocalesOf([name]).length) throw RangeError();
      const format = new Intl.NumberFormat(name, options.value);

      return {
        value: format.format(number),
        parts: format.formatToParts(number),
        code:
          "new Intl.NumberFormat(" +
          JSON.stringify(name) +
          ", " +
          JSON.stringify(options.value, null, 2) +
          ").format(" +
          number +
          ");",
      };
    } catch {
      return { error: "Check the locale and use a three-letter currency code." };
    }
  });

  const list = useId();
</script>

<template>
  <div class="split">
    <div class="stack control-grid">
      <label
        >Number<input
          v-model="value"
          inputmode="decimal"
      /></label>
      <label
        >Locale<input
          v-model="locale"
          :list="list"
          spellcheck="false"
      /></label>
      <datalist :id="list">
        <option
          v-for="item in locales"
          :key="item"
          :value="item"
        />
      </datalist>
      <label
        >Style<select v-model="type">
          <option value="currency">Currency</option>
          <option value="decimal">Decimal</option>
          <option value="percent">Percent</option>
          <option value="unit">Unit</option>
        </select></label
      >
      <label v-if="type === 'currency'"
        >Currency<input
          v-model="currency"
          maxlength="3"
      /></label>
      <label v-if="type === 'unit'"
        >Unit<select v-model="unit">
          <option
            v-for="u in [
              'kilometer-per-hour',
              'mile-per-hour',
              'celsius',
              'fahrenheit',
              'kilogram',
              'meter',
              'megabyte',
              'liter',
              'hour',
            ]"
            :key="u"
          >
            {{ u }}
          </option>
        </select></label
      >
      <label
        >Notation<select v-model="notation">
          <option value="standard">Standard</option>
          <option value="compact">Compact</option>
          <option value="scientific">Scientific</option>
          <option value="engineering">Engineering</option>
        </select></label
      >
      <label
        >Max decimals · {{ decimals
        }}<input
          v-model.number="decimals"
          type="range"
          min="0"
          max="12"
      /></label>
      <label class="inline"
        ><input
          v-model="grouping"
          type="checkbox"
        />Group digits</label
      >
    </div>
    <p
      v-if="result.error"
      class="error"
      role="alert"
    >
      {{ result.error }}
    </p>
    <div
      v-else
      class="stack"
    >
      <div class="row apart formatted-value">
        <b dir="auto">{{ result.value }}</b><CopyButton :text="result.value!" />
      </div>
      <div class="row">
        <div
          v-for="(part, i) in result.parts"
          :key="i"
          class="metric"
        >
          <b>{{ part.value }}</b>{{ part.type }}
        </div>
      </div>
      <OutputBox
        title="JavaScript"
        file="format-number.js"
        small
        :text="result.code!"
      />
    </div>
  </div>
</template>

<style scoped>
  .formatted-value {
    padding: 18px;
    border: 1px solid var(--line);
    border-radius: 10px;
    background: var(--bg);
  }
  .formatted-value b {
    font: 600 clamp(24px, 4cqw, 44px) var(--display);
    overflow-wrap: anywhere;
    font-variant-numeric: tabular-nums;
  }
  .metric {
    flex: 1;
    min-width: 70px;
  }
</style>
