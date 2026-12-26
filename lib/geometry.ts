export function fitRatio(width: number, height: number, target: number, byWidth: boolean) {
  if ([width, height, target].some((n) => !Number.isSafeInteger(n) || n <= 0 || n > 1000000))
    throw Error("Use whole pixel values between 1 and 1,000,000.");

  let a = width,
    b = height;

  while (b) [a, b] = [b, a % b];

  return {
    x: width / a,
    y: height / a,
    width: byWidth ? target : Math.max(1, Math.round((target * width) / height)),
    height: byWidth ? Math.max(1, Math.round((target * height) / width)) : target,
  };
}

export function tileStyle(kind: string, size: number, weight: number, ink: string, paper: string) {
  const stroke = ink + " " + weight + "px, transparent " + weight + "px";

  const image =
    kind === "Grid"
      ? "linear-gradient(" + stroke + "), linear-gradient(90deg, " + stroke + ")"
      : kind === "Dots"
        ? "radial-gradient(circle, " + stroke + ")"
        : kind === "Checks"
          ? "conic-gradient(" + ink + " 25%, transparent 0 50%, " + ink + " 0 75%, transparent 0)"
          : "repeating-linear-gradient(45deg, " +
            ink +
            " 0 " +
            weight +
            "px, transparent " +
            weight +
            "px " +
            size +
            "px)";

  return {
    "background-color": paper,
    "background-image": image,
    "background-size": kind === "Stripes" ? "auto" : size + "px " + size + "px",
  };
}
