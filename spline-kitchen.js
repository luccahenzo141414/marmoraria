// Scene dimensions in centimetres, shared with the editable Spline composition.
export const palette = {
  navy: "#163549",
  iron: "#15191c",
  stone: "#e6e1d6",
  rim: "#28485a",
  brass: "#bf8950",
  sink: "#303639",
  oak: "#976540",
  wall: "#dad0bf",
  floor: "#b6aa98",
  glow: "#fff4d3",
  clay: "#b45b37",
};
// Cross-section of the lathed ceramic vessel from the Higgsfield scene.
export const vase = [
  [0, 0],
  [7, 0],
  [8, 1],
  [11, 6],
  [12, 10],
  [11, 14],
  [9, 17],
  [5, 20],
  [4, 22],
  [4, 27],
  [3.3, 27],
  [3.3, 22],
  [4, 20],
  [8, 16],
  [10, 13],
  [11, 10],
  [10, 6],
  [7, 2],
  [0, 2],
];
export function kitchen() {
  const parts = [];
  function box(name, finish, x, y, z, w, h, d, phase = 1) {
    parts.push({ name, finish, x, y, z, w, h, d, phase });
  }
  box("Corpo", "navy", 0, -45, 0, 253, 81, 95);
  box("Rodapé", "iron", 0, -87, 0, 243, 10, 83);
  for (const s of [-1, 1])
    box("Cascata " + s, "stone", 131 * s, -48, 0, 10, 88, 114);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 62.6;
    box("Porta " + i, "navy", x, -44, 49, 61.7, 78, 3);
    box("Puxador " + i, "brass", x, -10, 51, 29, 1.3, 2.3);
    for (const s of [-1, 1])
      box("Moldura " + i + " " + s, "rim", x + 28 * s, -44, 51, 1.3, 71, 1);
  }
  box("Cuba", "iron", -55, 4.3, -4, 59, 1, 34, 2);
  box("Interior da cuba", "sink", -55, 4.9, -4, 56, 0.4, 31, 2);
  box("Torneira", "brass", -55, 22, -26, 3, 36, 3, 2);
  box("Bica", "brass", -55, 40, -16, 3, 3, 23, 2);
  box("Saída", "brass", -55, 36, -6, 3, 8, 3, 2);
  box("Tábua", "oak", 70, 5, 6, 52, 2, 33, 2);
  box("Parede", "wall", 0, 63, -245, 610, 310, 9, 3);
  box("Piso", "floor", 0, -95, -32, 610, 6, 495, 3);
  box("Balcão", "navy", 0, -47, -207, 522, 90, 64, 3);
  box("Frontão", "stone", 0, 37, -237, 370, 90, 6, 3);
  box("Tampo traseiro", "stone", 0, 0, -205, 526, 5, 69, 3);
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 44;
    box("Aéreo " + i, "oak", x, 147, -218, 43.4, 134, 44, 3);
    box("Gaveta " + i, "rim", x, -44, -174, 43.3, 80, 3, 3);
  }
  for (const s of [-1, 1])
    box("Coluna " + s, "oak", s * 219, 61, -208, 84, 306, 65, 3);
  box("Luz indireta", "glow", 0, 79, -210, 352, 2, 27, 3);
  for (const s of [-1, 1])
    box("Cabo " + s, "iron", s * 74, 157, 0, 0.9, 116, 0.9, 4);
  box("Pendente", "brass", 0, 98, 0, 189, 6, 6, 4);
  box("Difusor", "glow", 0, 94.7, 0, 187, 1, 5, 4);
  parts.push({
    name: "Cerâmica",
    phase: 2,
    x: 75,
    y: 19.5,
    z: 5,
    finish: "clay",
  });
  return parts;
}
export function quarry(n) {
  const vertices = [],
    raw = [],
    indices = [],
    uvs = [];
  // Use matching grids on all six faces so adjacent edges share the same deformation.
  for (let axis = 0; axis < 3; axis++)
    for (const side of [-1, 1]) {
      const base = vertices.length / 3;
      for (let j = 0; j <= n; j++)
        for (let i = 0; i <= n; i++) {
          const p = [0, 0, 0];
          p[axis] = side;
          p[(axis + 1) % 3] = (2 * i) / n - 1;
          p[(axis + 2) % 3] = (2 * j) / n - 1;
          const [x, y, z] = p;
          const radius = Math.pow(x ** 6 + y ** 6 + z ** 6, -1 / 6);
          const edge = Math.min(1, (x * x + y * y + z * z - 1) * 0.65);
          const noise = Math.sin(13 * x + 37 * y + 73 * z) * 16244.3;
          const chip =
            (0.014 + 0.018 * edge) * (noise - Math.floor(noise) - 0.5) +
            0.028 * Math.sin(4 * x + 7 * y - 3 * z) +
            0.015 * Math.sin(x * 15 - y * 4 + z * 6) -
            0.052 * Math.abs(Math.sin(3 * x - 3 * y + z * 2.5)) * edge;
          const r = radius * (1 + chip + 0.047 * x - 0.04 * z);
          raw.push(x * 116 * r, (y * 66 + 8 * x - 7 * z) * r, z * 72 * r);
          vertices.push(x * 136, y * 4, z * 57);
          uvs.push((x + 0.15 * y + 1.2) / 2.4, (z + 0.42 * y + 1.5) / 3);
          if (i < n && j < n) {
            const a = base + j * (n + 1) + i,
              b = a + 1,
              c = a + n + 1,
              d = c + 1;
            if (side === 1) indices.push(a, b, c, b, d, c);
            else indices.push(a, c, b, b, c, d);
          }
        }
    }
  return { vertices, raw, indices, uvs };
}
export function ease(start, end, t) {
  const x = Math.min(1, Math.max(0, (t - start) / (end - start)));
  return x * x * (3 - 2 * x);
}
export function sculpt(rock, positions, t) {
  const trim = ease(0.05, 0.42, t);
  const cut = ease(0.26, 0.62, t);
  for (let i = 0; i < positions.length; i += 3) {
    const u = rock.vertices[i] / 136;
    const v = rock.vertices[i + 1] / 4;
    const w = rock.vertices[i + 2] / 57;
    const wave = 0.012 * Math.sin(11 * w + u * 13 + v * 7) * (1 - cut);
    positions[i] = rock.raw[i] * (1 - trim) + (115 + 21 * cut) * u * trim;
    positions[i + 1] =
      rock.raw[i + 1] * (1 - trim) + (54 - 50 * cut) * v * trim;
    positions[i + 2] = rock.raw[i + 2] * (1 - trim) + (62 - 5 * cut) * w * trim;
    positions[i + 1] += wave * 40;
  }
}
export function stagePose(phase, t) {
  const amount = ease(0.56 + phase * 0.067, 0.73 + phase * 0.065, t);
  return {
    amount,
    dy: (1 - amount) * (phase === 4 ? 105 : phase === 2 ? 48 : -115),
  };
}
