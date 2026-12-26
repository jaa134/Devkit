export type Point = { x: number; y: number };
export type Stroke = { restore: boolean; size: number; points: Point[] };

export function paint(ctx: CanvasRenderingContext2D, img: HTMLImageElement, stroke: Stroke) {
  const { points, size, restore } = stroke;
  const radius = size / 2;
  ctx.save();
  ctx.beginPath();

  for (let i = 0; i < points.length; i++) {
    const p = points[i]!;
    ctx.moveTo(p.x + radius, p.y);
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    if (!i) continue;
    const prev = points[i - 1]!;
    const angle = Math.atan2(p.y - prev.y, p.x - prev.x);

    const dx = Math.sin(angle) * radius,
      dy = -Math.cos(angle) * radius;

    ctx.moveTo(prev.x + dx, prev.y + dy);
    ctx.lineTo(p.x + dx, p.y + dy);
    ctx.lineTo(p.x - dx, p.y - dy);
    ctx.lineTo(prev.x - dx, prev.y - dy);
    ctx.closePath();
  }

  ctx.clip();
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  if (restore) ctx.drawImage(img, 0, 0);
  ctx.restore();
}
