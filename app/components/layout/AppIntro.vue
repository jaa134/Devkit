<script setup lang="ts">
  import introScript from "~/assets/intro.js?raw";

  if (import.meta.server) useServerHead({ script: [{ innerHTML: introScript }] });

  function dismiss() {
    delete document.documentElement.dataset.intro;
    window.removeEventListener("keydown", dismiss);
    window.removeEventListener("hashchange", dismiss);
  }

  onMounted(() => {
    if (!document.documentElement.hasAttribute("data-intro")) return;
    window.addEventListener("keydown", dismiss);
    window.addEventListener("hashchange", dismiss);
  });

  onBeforeUnmount(dismiss);
</script>

<template>
  <div
    class="intro"
    aria-hidden="true"
    @click="dismiss"
    @wheel.passive="dismiss"
    @animationend.self="dismiss"
  >
    <div class="intro-brand">
      <svg viewBox="0 0 36 36">
        <path d="M0 29 12 7h7L7 29Z" />
        <path d="M12 29 24 7h7L19 29Z" />
        <path d="M24 29 30 18h6l-6 11Z" />
      </svg>
      <span>Devkit</span>
      <div class="track" />
    </div>
  </div>
</template>

<style scoped>
  .intro {
    /* Always uncover the static library if the app fails to mount. */
    --exit-delay: 5s;
    --entrance: cubic-bezier(0.2, 0.85, 0.25, 1);
    display: none;
    position: fixed;
    inset: 0;
    z-index: 100;
    place-items: center;
    overflow: hidden;
    user-select: none;
    background: radial-gradient(ellipse at center, #19182d, var(--bg) 64%);
    animation: reveal 220ms ease-in calc(var(--exit-delay) + 100ms) forwards;
  }

  html[data-intro] .intro {
    display: grid;
  }

  .app[data-ready="true"] .intro {
    --exit-delay: 800ms;
  }

  .intro::before {
    content: "";
    position: absolute;
    inset: 0;
    background: radial-gradient(circle, #b9acff40 1px, transparent 1.3px) center / 24px 24px;
    mask-image: radial-gradient(ellipse 490px 320px, transparent 21%, #000 49%, transparent);
  }

  .intro-brand {
    position: relative;
    display: flex;
    gap: 0.27em;
    align-items: center;
    font:
      620 min(20vw, 50vh, clamp(40px, 11vw, 64px)) / 1 "Outfit Variable",
      sans-serif;
    letter-spacing: -0.045em;
    padding-bottom: 0.34em;
    animation: depart 180ms ease-in var(--exit-delay) forwards;
  }

  svg {
    width: 1.12em;
    fill: var(--accent);
    filter: drop-shadow(0 0 16px #9072ff50);
  }

  path {
    animation: assemble 430ms var(--entrance) backwards;
  }

  path:nth-child(2) {
    animation-delay: 75ms;
    fill: #a395ff;
  }

  path:nth-child(3) {
    animation-delay: 150ms;
    fill: #917dfb;
  }

  span {
    animation: wordmark 480ms var(--entrance) 175ms backwards;
  }

  .track {
    position: absolute;
    inset: auto 0 0;
    height: 2px;
    border-radius: 2px;
    background: #b9acff26;
    overflow: hidden;
  }

  .track::after {
    content: "";
    display: block;
    height: 100%;
    background: linear-gradient(90deg, #8062f4, #cbbfff 87%, white);
    transform-origin: left;
    animation: sweep 810ms cubic-bezier(0.42, 0, 0.15, 1) backwards;
  }

  @keyframes assemble {
    from {
      opacity: 0;
      transform: translate(-9px, 16.5px);
    }
  }

  @keyframes wordmark {
    from {
      opacity: 0;
      transform: translateX(-0.26em);
      clip-path: inset(0 100% 0 0);
    }
    to {
      clip-path: inset(0 -0.08em 0 0);
    }
  }

  @keyframes sweep {
    from {
      transform: scaleX(0);
    }
  }

  @keyframes depart {
    to {
      opacity: 0;
      transform: translateY(-0.12em) scale(0.96);
    }
  }

  @keyframes reveal {
    to {
      opacity: 0;
      visibility: hidden;
    }
  }
</style>
