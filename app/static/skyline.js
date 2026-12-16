/* Stockholm skyline illustration. */
(function buildStockholm() {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const base = [], win = [];
    const R = (x, y, w, h, cls, extra = "") => base.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}" ${extra}/>`);
    const P = (d, cls) => base.push(`<path d="${d}" class="${cls}"/>`);
    const windows = (x, y, w, h, cw = 11, rh = 17, ww = 5, wh = 8, litP = 0.45) => {
      const cols = Math.max(1, Math.floor((w - 6) / cw)), rows = Math.max(1, Math.floor((h - 14) / rh));
      const ox = x + (w - (cols - 1) * cw - ww) / 2;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
        win.push(`<rect x="${(ox + c * cw).toFixed(1)}" y="${y + 10 + r * rh}" width="${ww}" height="${wh}" rx="1" class="win${rnd() < litP ? " lit" : ""}"/>`);
    };

    // far hills & distant blocks (Södermalm)
    P("M0 280 V236 Q60 224 120 230 L170 220 Q260 210 360 224 L720 218 Q800 208 880 222 L1200 212 V280Z", "sk-far");
    [[700, 196, 26, 84], [732, 206, 20, 74], [1120, 168, 34, 112], [1160, 186, 40, 94], [1086, 200, 30, 80]].forEach(([x, y, w, h]) => R(x, y, w, h, "sk-far"));

    // Globen (Avicii Arena)
    P("M50 280 A58 58 0 0 1 166 280Z", "sk-globe");
    base.push('<path class="sk-globe-l" d="M58 262 H158 M72 244 H144 M108 222 V280 M80 280 Q86 240 108 222 Q130 240 136 280"/>');

    // trees
    [[178, 266, 13], [196, 262, 15], [214, 268, 11], [770, 266, 12], [786, 262, 14], [1068, 266, 12], [1084, 262, 13]].forEach(([x, y, r]) =>
      base.push(`<circle cx="${x}" cy="${y}" r="${r}" class="sk-tree"/>`));

    // Riddarholmen Church with cast-iron spire
    R(230, 205, 92, 75, "sk-brick");
    P("M226 205 H326 L314 190 H238Z", "sk-roof");
    R(258, 150, 36, 56, "sk-brick2");
    R(254, 145, 44, 7, "sk-iron");
    P("M260 145 H292 L276 34Z", "sk-iron");
    base.push('<path class="sk-lattice" d="M266 128 H286 M269 108 H283 M271 88 H281 M273 68 H279 M266 128 L276 34 L286 128"/>');
    for (let i = 0; i < 4; i++) win.push(`<path d="M${240 + i * 20} 262 v-24 a4 4 0 0 1 8 0 v24z" class="win${rnd() < .5 ? " lit" : ""}"/>`);

    // Storkyrkan bell tower (behind facades)
    R(528, 104, 36, 176, "f1");
    P("M522 106 Q546 62 570 106Z", "sk-copper");
    R(540, 66, 12, 14, "sk-copper");
    P("M540 66 L546 46 L552 66Z", "sk-copper");
    base.push('<circle cx="546" cy="44" r="3" class="sk-gold"/>');
    windows(528, 120, 36, 40, 14, 20, 6, 11, .3);

    // Tyska kyrkan – green copper spire
    R(652, 118, 30, 162, "sk-brick");
    P("M648 120 H686 L667 26Z", "sk-copper");
    base.push('<circle cx="667" cy="138" r="7" class="sk-gold"/>');

    // Gamla Stan facades
    const widths = [40, 46, 36, 50, 40, 44, 38, 48, 42, 44];
    let x = 340;
    widths.forEach((w, i) => {
      const h = 88 + Math.round(rnd() * 46), y = 280 - h, cls = `f${(i % 6) + 1}`;
      R(x, y, w, h, cls);
      const g = i % 3;
      if (g === 0) P(`M${x} ${y} L${x + w / 2} ${y - 20} L${x + w} ${y}Z`, cls);
      else if (g === 1) { const s = w / 5; P(`M${x} ${y} V${y - 6} H${x + s} V${y - 12} H${x + 2 * s} V${y - 18} H${x + 3 * s} V${y - 12} H${x + 4 * s} V${y - 6} H${x + w} V${y}Z`, cls); }
      else P(`M${x - 2} ${y} H${x + w + 2} L${x + w - 6} ${y - 10} H${x + 6}Z`, "sk-roof");
      R(x, y + 2, w, 3, "sk-roof", 'opacity=".25"');
      windows(x, y, w, h - 8);
      x += w;
    });

    // Stockholm City Hall (Stadshuset)
    R(800, 182, 230, 98, "sk-brick");
    R(796, 176, 238, 8, "sk-copper");
    for (let i = 0; i < 9; i++) base.push(`<path d="M${810 + i * 24} 280 v-22 a7 7 0 0 1 14 0 v22z" class="sk-arch"/>`);
    windows(800, 186, 200, 48, 16, 18, 6, 10, .5);
    R(806, 148, 28, 30, "sk-brick2");
    P("M802 150 Q820 124 838 150Z", "sk-copper");
    R(996, 76, 52, 204, "sk-brick");
    R(992, 72, 60, 7, "sk-copper");
    R(1008, 48, 28, 25, "sk-copper");
    P("M1004 50 H1040 L1022 36Z", "sk-copper");
    base.push('<line x1="1022" y1="36" x2="1022" y2="24" class="sk-spire-line"/>');
    const crown = (cx, cy) => `<path d="M${cx - 6} ${cy + 3} L${cx - 6} ${cy - 3} L${cx - 3} ${cy} L${cx} ${cy - 5} L${cx + 3} ${cy} L${cx + 6} ${cy - 3} L${cx + 6} ${cy + 3}Z" class="sk-gold"/>`;
    base.push(crown(1014, 12), crown(1030, 12), crown(1022, 24));
    for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++)
      win.push(`<rect x="${1010 + c * 18}" y="${92 + r * 28}" width="6" height="16" rx="3" class="win${rnd() < .5 ? " lit" : ""}"/>`);
    windows(1008, 52, 28, 20, 9, 18, 4, 8, .9);

    // modern blocks (right)
    [[1100, 214, 44, 66], [1146, 200, 52, 80]].forEach(([bx, by, w, h], i) => { R(bx, by, w, h, i ? "f6" : "sk-brick2"); windows(bx, by, w, h, 10, 14, 5, 6, .55); });

    // quay
    R(0, 276, 1200, 6, "sk-quay");

    document.getElementById("cityBase").innerHTML = base.join("");
    document.getElementById("cityWin").innerHTML = win.join("");

    // stars
    const stars = [];
    for (let i = 0; i < 70; i++)
      stars.push(`<circle cx="${(rnd() * 1200).toFixed(0)}" cy="${(rnd() * 330).toFixed(0)}" r="${(0.5 + rnd() * 1.3).toFixed(1)}" style="animation-delay:${(-rnd() * 3).toFixed(2)}s"/>`);
    document.getElementById("stars").innerHTML = stars.join("");
  })();
