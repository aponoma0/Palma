import type { Point } from "../types";
export const CONNECTIONS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [0, 17],
  [17, 18],
  [18, 19],
  [19, 20],
];
export function renderHand(
  canvas: HTMLCanvasElement,
  points: Point[],
  width: number,
  height: number,
  trail: Point[],
) {
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);
  if (points.length !== 21) return;
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#B9B5EF";
  CONNECTIONS.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(points[a].x * width, points[a].y * height);
    ctx.lineTo(points[b].x * width, points[b].y * height);
    ctx.stroke();
  });
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#F3F0E880";
  ctx.beginPath();
  trail.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x * width, p.y * height);
    else ctx.lineTo(p.x * width, p.y * height);
  });
  ctx.stroke();
  points.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(p.x * width, p.y * height, i === 0 ? 7 : 4, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? "#E0ED59" : "#F3F0E8";
    ctx.fill();
  });
}
