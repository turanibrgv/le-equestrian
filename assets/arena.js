// A small software 3D renderer. Cross sections form the body, mane and articulated limbs.
window.Arena = (() => {
  const { sin, cos, PI } = Math,
    tau = 2 * PI;
  const palettes = [
    [156, 69, 34],
    [204, 193, 172],
    [199, 134, 60],
    [104, 49, 32],
    [174, 104, 69],
    [44, 40, 44],
    [165, 148, 133],
    [169, 130, 78],
    [85, 87, 99],
    [98, 49, 31],
    [218, 191, 147],
    [141, 82, 58],
    [38, 34, 32],
    [163, 160, 156],
    [166, 78, 40],
    [173, 119, 51],
  ];
  function horse(ctx, x, y, scale, yaw, slot, time, run) {
    const faces = [],
      base = palettes[slot % 16] || palettes[0],
      mane = [1, 2, 10, 13, 14].includes(slot) ? [224, 198, 154] : [40, 27, 24],
      dark = [32, 25, 26];
    const phase = time * tau * 1.5,
      bob = run ? 0.065 * cos(phase) : 0.008 * sin(time * 2);
    function project([a, b, c]) {
      const z = c * cos(yaw) - a * sin(yaw),
        d = 6 / (6 - z);
      return [(a * cos(yaw) + c * sin(yaw)) * d, (b + bob - 0.16 * z) * d, z];
    }
    function ring(rows, axis, paint, n = 10) {
      let prev;
      for (const [a, b, c, r, q] of rows) {
        const next = Array.from({ length: n }, (_, i) => {
          const l = r * cos((tau * i) / n),
            z = q * sin((tau * i) / n);
          return project([a + (axis ? l : 0), b + (axis ? 0 : l), c + z]);
        });
        if (prev)
          for (let i = 0; i < n; i++) {
            let j = (i + 1) % n,
              A = prev[i],
              B = prev[j],
              C = next[j],
              D = next[i];
            let u = B[0] - A[0],
              v = B[1] - A[1],
              w = B[2] - A[2],
              p = D[0] - A[0],
              q = D[1] - A[1],
              r = D[2] - A[2];
            let nx = v * r - w * q,
              ny = w * p - u * r,
              nz = u * q - v * p;
            const light =
              0.63 +
              0.56 *
                Math.max(
                  -0.55,
                  (Math.sign(nz) * (-0.5 * nx - 0.85 * ny + 0.38 * nz)) /
                    (Math.hypot(nx, ny, nz) || 1),
                );
            faces.push([
              (A[2] + B[2] + C[2] + D[2]) / 4,
              A,
              B,
              C,
              D,
              "rgb(" +
                paint.map((k) => Math.round(k * light + 5)).join(",") +
                ")",
            ]);
          }
        prev = next;
      }
    }
    function oval(a, b, c, r, q, z, col) {
      ring(
        [-1, -0.7, 0, 0.7, 1].map((k) => [
          a + k * r,
          b,
          c,
          q * Math.sqrt(1 - k * k),
          z * Math.sqrt(1 - k * k),
        ]),
        0,
        col,
        8,
      );
    }
    ring(
      [
        [-0.84, -0.19, 0, 0.01, 0.01],
        [-0.76, -0.22, 0, 0.23, 0.22],
        [-0.55, -0.2, 0, 0.35, 0.3],
        [-0.26, -0.16, 0, 0.32, 0.27],
        [0.12, -0.16, 0, 0.34, 0.31],
        [0.44, -0.21, 0, 0.35, 0.3],
        [0.64, -0.24, 0, 0.28, 0.23],
        [0.76, -0.26, 0, 0.06, 0.03],
      ],
      0,
      base,
      14,
    );
    const arch = run ? 0.13 + 0.05 * sin(phase) : 0.02 * sin(time * 1.8);
    ring(
      [
        [0.35, -0.24, 0, 0.27, 0.25],
        [0.52, -0.47, 0, 0.31, 0.21],
        [0.64, -0.68 + arch / 2, 0, 0.23, 0.16],
        [0.79, -0.88 + arch, 0, 0.2, 0.13],
        [0.93, -0.95 + arch, 0, 0.13, 0.11],
        [1, -0.97 + arch, 0, 0.01, 0.01],
      ],
      1,
      base,
    );
    ring(
      [
        [0.13, -0.46, 0, 0.04, 0.05],
        [0.34, -0.6, 0, 0.08, 0.105],
        [0.56, -0.88 + arch, 0, 0.09, 0.09],
        [0.78, -1.03 + arch, 0, 0.11, 0.08],
        [0.94, -1.04 + arch, 0, 0.03, 0.04],
      ],
      1,
      mane,
    );
    ring(
      [
        [0.78, -0.87 + arch, 0, 0.09, 0.1],
        [0.93, -0.88 + arch, 0, 0.17, 0.145],
        [1.04, -0.85 + arch, 0, 0.14, 0.12],
        [1.19, -0.7 + arch, 0, 0.095, 0.095],
        [1.29, -0.62 + arch, 0, 0.087, 0.09],
        [1.35, -0.6 + arch, 0, 0.02, 0.025],
      ],
      0,
      base,
    );
    oval(1.295, -0.614 + arch, 0, 0.075, 0.075, 0.09, dark);
    for (const side of [-1, 1]) {
      ring(
        [
          [0.93, -0.97 + arch, side * 0.075, 0.06, 0.04],
          [0.925, -1.08 + arch, side * 0.085, 0.042, 0.032],
          [0.91, -1.19 + arch, side * 0.115, 0.001, 0.001],
        ],
        1,
        base,
        6,
      );
      oval(1.034, -0.876 + arch, side * 0.122, 0.026, 0.025, 0.02, dark);
      for (const front of [-1, 1]) {
        const root = front === 1 ? 0.49 : -0.53,
          z = 0.16 * side;
        const f = phase + (front < 0 ? 3.4 : 0) + side * 0.48;
        const a = run ? 0.64 * sin(f) : side * 0.105;
        const knee = root + 0.5 * sin(a) + (front === 1 ? 0 : 0.115);
        const ky = -0.14 + 0.52 * cos(a);
        const lift = run ? Math.max(0, cos(f)) * 0.32 : 0;
        const foot = root + (run ? 0.58 * sin(f - 0.42) : side * 0.13) - 0.04;
        const fy = 0.94 - bob - lift;
        const hock =
          knee * 0.55 + foot * 0.45 - (front < 0 ? 0.145 : 0.02) - lift * 0.65;
        const ankle = foot - 0.035;
        ring(
          [
            [root, -0.38, z, 0.08, 0.065],
            [root, -0.15, z, 0.185, 0.126],
            [
              root * 0.6 + knee * 0.4,
              0.09,
              z,
              front === 1 ? 0.094 : 0.155,
              0.092,
            ],
            [knee, ky, z, 0.061, 0.061],
            [hock, ky + 0.16, z, 0.053, 0.048],
            [ankle, fy - 0.14, z, 0.036, 0.034],
            [foot, fy - 0.065, z, 0.05, 0.043],
          ],
          1,
          base,
          8,
        );
        ring(
          [
            [foot, fy - 0.09, z, 0.047, 0.045],
            [foot + 0.017, fy, z, 0.077, 0.055],
            [foot + 0.017, fy, z, 0.001, 0.001],
          ],
          1,
          dark,
          8,
        );
      }
    }
    ring(
      [
        [-0.65, -0.43, 0, 0.06, 0.06],
        [-0.84, -0.38, 0, 0.11, 0.097],
        [-0.96, -0.16, 0, 0.1, 0.079],
        [-1.02 - (run ? 0.28 : 0), 0.17, 0, 0.095, 0.068],
        [
          -1.1 - (run ? 0.39 : 0) + 0.07 * sin(time * PI),
          0.47,
          0.05,
          0.09,
          0.055,
        ],
        [-1.19 - (run ? 0.5 : 0), 0.55, 0.09, 0.008, 0.01],
      ],
      1,
      mane,
    );
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#160c0866";
    ctx.beginPath();
    ctx.ellipse(0, 0.965, 0.45 + 0.63 * Math.abs(cos(yaw)), 0.08, 0, 0, tau);
    ctx.fill();
    ctx.lineWidth = 0.004;
    for (const [, a, b, c, d, col] of faces.sort((a, b) => a[0] - b[0])) {
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      for (const pt of [b, c, d]) ctx.lineTo(pt[0], pt[1]);
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = col;
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
  function draw(canvas, t, angle, slot, running, herd = false) {
    const g = canvas.getContext("2d"),
      w = canvas.width,
      h = canvas.height;
    g.save();
    g.scale(w / 1280, h / 720);
    const bg = g.createLinearGradient(0, 0, 0, 720);
    ["#4a4655", "#e08d57", "#fdd895", "#95582c", "#3e271e"].forEach((v, i) =>
      bg.addColorStop(i / 4, v),
    );
    g.fillStyle = bg;
    g.fillRect(0, 0, 1280, 720);
    g.fillStyle = "#fff0bb";
    g.beginPath();
    g.arc(940, 222, 90, 0, tau);
    g.fill();
    for (let k = 0; k < 4; k++) {
      g.fillStyle = ["#a4543d55", "#78413388", "#5d362ae0", "#392724"][k];
      g.beginPath();
      g.moveTo(0, 550);
      for (let i = 0; i <= 1280; i += 5) {
        let v = i + (running ? 12 * sin((t * PI) / 2) * (k + 1) : 0);
        g.lineTo(
          i,
          300 +
            k * 56 +
            sin(v * 0.007 + k) * 51 +
            cos(v * 0.022 + k) * 8 +
            sin(v * 0.054) * 4,
        );
      }
      g.lineTo(1280, 550);
      g.fill();
    }
    for (let i = 0; i < 180; i++) {
      g.fillStyle = i % 2 ? "#ffcd743d" : "#120c1833";
      g.fillRect(
        ((i * 214.4 + (running ? t * 690 : 0)) % 1380) - 70,
        551 + ((i * 137) % 169),
        18 + (i % 40),
        1.8,
      );
    }
    if (herd) {
      horse(g, 665, 402, 161, PI, 2, t + 0.34, true);
      horse(g, 1110, 404, 166, PI, 1, t + 0.14, true);
      horse(g, 904, 417, 224, PI + 0.05, 3, t, true);
    } else horse(g, 640, 367, 262, angle, slot, t, running);
    g.restore();
  }
  return { draw };
})();
