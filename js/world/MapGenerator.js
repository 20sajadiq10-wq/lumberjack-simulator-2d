export const TILE = 32;

export class MapGenerator {
  constructor(game) { this.game = game; }

  generate() {
    const W = 120, H = 120;
    const data = new Array(W * H).fill(0); // 0 = grass
    // Rivers (simple vertical + horizontal)
    const riverX = 60;
    for (let y = 0; y < H; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        const x = riverX + dx + Math.floor(Math.sin(y * 0.15) * 2);
        if (x >= 0 && x < W) data[y * W + x] = 2;
      }
    }
    // Lake cluster
    for (let y = 20; y < 40; y++)
      for (let x = 20; x < 40; x++) {
        const d = Math.hypot(x - 30, y - 30);
        if (d < 8) data[y * W + x] = 2;
      }
    // Paths
    for (let x = 40; x < 80; x++) data[60 * W + x] = 5;
    for (let y = 30; y < 90; y++) data[y * W + 45] = 5;

    // Rocks/stone clusters
    for (let i = 0; i < 40; i++) {
      const x = Math.floor(Math.random() * W), y = Math.floor(Math.random() * H);
      if (data[y * W + x] === 0) data[y * W + x] = 3;
    }

    // Snow biome in top-right corner
    for (let y = 0; y < 30; y++)
      for (let x = 90; x < W; x++) if (data[y * W + x] === 0) data[y * W + x] = 4;

    return { width: W, height: H, data };
  }
}
