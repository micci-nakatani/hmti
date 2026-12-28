// ブラックゲイズ / 白昼夢の迷い人: 雪原に立つ巨大な光の輪へ、ひとり歩いていく旅人
export default (k) => {
  const { linear, radial, rect, glow, shape, poly, between, n, rnd, blur, noise } = k;
  const line = (d, c, w, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
  const HZ = 668, SX = 500, SY = 520;
  let b = rect(linear([[0, '#bfa0d2'], [0.16, '#e6b0ca'], [0.38, '#ffc8ba'], [0.6, '#ffe6bd'], [0.7, '#fff3d6'], [1, '#f3d9dc']]));
  // 高い空の筋雲
  for (let i = 0; i < 46; i++) { const x = between(-100, 1000), y = between(20, 560), w = between(140, 460), t = y / 560; b += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w * 0.5)}" ry="${n(between(5, 17))}" transform="rotate(${n(between(-9, -3))} ${n(x)} ${n(y)})" fill="${rnd() < 0.55 ? '#fff0dc' : t < 0.5 ? '#b593c4' : '#f2a9b4'}" opacity="${n(between(0.2, 0.5))}"/>`; }
  b += glow(SX, SY, 520, '#fff2c4', 1) + glow(SX, SY, 260, '#fffdf0', 1);
  // 光の輪
  for (const [r, w, c, a] of [[300, 46, '#ffd98f', 0.55], [300, 24, '#ffeebc', 0.95], [300, 8, '#ffffff', 1], [330, 5, '#e79bb0', 0.75], [268, 5, '#f0b27a', 0.7], [392, 14, '#fff3d6', 0.5], [406, 4, '#c89ac8', 0.55]]) b += `<circle cx="${SX}" cy="${SY}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${a}"/>`;
  // 子午線
  b += rect(linear([[0, '#ffffff', 0], [0.45, '#fffbe8', 0.9], [1, '#ffffff', 1]]), SX - 5, 235, 10, HZ - 235);
  b += rect(linear([[0, '#ffffff', 0], [0.5, '#fff6d6', 0.55], [1, '#ffffff', 0]], 0, 0, 1, 0), SX - 34, 235, 68, HZ - 235);
  for (const m of [-1, 1]) b += glow(SX + m * 300, SY, 80, '#fffdf0', 1);
  b += `<circle cx="${SX}" cy="${SY}" r="66" fill="#ffffff"/>`;
  // 霞む山なみ
  const range = (y0, amp, f, off, top, bot) => { const p = [[-10, HZ + 30]]; for (let x = -10; x <= 1010; x += 10) { const e = Math.min(1, Math.abs(x - SX) / 420) ** 0.9; let v = 0; for (let o = 0, a = 1, q = f; o < 4; o++, a *= 0.5, q *= 2.1) v += (1 - Math.abs(noise(x * q + off, o * 7) * 2 - 1)) * a; p.push([x, y0 - (v / 1.9) * amp * (0.12 + e)]); } p.push([1010, HZ + 30]); return shape(poly(p), linear([[0, top], [1, bot]])); };
  b += range(660, 200, 0.0042, 3, '#cfa3c6', '#ffe3c8') + range(672, 110, 0.007, 40, '#b78fc0', '#fbd3c6');
  // 雪原
  b += rect(linear([[0, '#fffaf0'], [0.18, '#fde6d6'], [0.5, '#efc8d2'], [1, '#b596c8']]), -10, HZ, 1020, 350);
  b += `<ellipse cx="${SX}" cy="${HZ + 8}" rx="430" ry="34" fill="${radial([[0, '#ffffff', 1], [1, '#fff3d6', 0]])}"/>`;
  const drift = (y, h, x0, x1, c1, c2) => shape(`M${x0} ${y}C${n(x0 + (x1 - x0) * 0.3)} ${y - h} ${n(x0 + (x1 - x0) * 0.6)} ${y - h * 0.8} ${x1} ${y}C${n(x0 + (x1 - x0) * 0.7)} ${y + h * 0.7} ${n(x0 + (x1 - x0) * 0.3)} ${y + h * 0.9} ${x0} ${y}Z`, linear([[0, c1], [0.4, c1], [1, c2]]));
  for (const [y, h, x0, x1] of [[706, 12, 40, 380], [712, 12, 610, 980], [752, 22, -120, 330], [760, 22, 660, 1120], [820, 32, -220, 380], [832, 34, 630, 1240], [900, 40, -160, 460], [912, 40, 560, 1180]]) b += drift(y, h, x0, x1, '#fff4e6', '#d2aecf');
  // 光の照り返し
  b += shape(poly([[SX - 40, HZ + 6], [SX + 40, HZ + 6], [SX + 230, 1010], [SX - 230, 1010]]), linear([[0, '#ffffff', 0.9], [1, '#ffe9c8', 0.12]]), blur(14));
  // 長い影: 足もとから手前へ伸びて、広がりながら薄れる
  b += shape('M489 786L513 786C530 830 566 880 572 936C560 980 540 1000 500 1004C452 1000 430 980 424 936C432 880 470 830 489 786Z', linear([[0, '#5f4488', 0.95], [0.35, '#8a69ab', 0.8], [0.75, '#b090c6', 0.35], [1, '#b596c8', 0]]), blur(5));
  // 足あと
  for (let i = 0; i < 12; i++) { const t = i / 11, y = 800 + t * t * 150, x = 536 + t * 130 + t * t * 60 + (i % 2 ? 8 : -8) * (1 + t * 1.4); b += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(3.5 + t * 9)}" ry="${n(2.4 + t * 5)}" fill="#9474b0" opacity=".9"/><ellipse cx="${n(x)}" cy="${n(y + 3 + t * 5)}" rx="${n(3 + t * 8)}" ry="${n(1 + t * 1.6)}" fill="#fff4e6"/>`; }
  // 旅人(後ろ姿)。逆光で、両側の縁だけが光る
  b += glow(500, 700, 130, '#fffdf0', 0.95) + '<g transform="translate(500 794) scale(.92 1.16) translate(-500 -794)">';
  const coat = linear([[0, '#7a5696'], [0.4, '#4a3168'], [1, '#2a1846']]);
  b += shape('M488 762H499L497 794Q488 799 481 793Z', '#24143c') + shape('M503 762H514L520 792Q512 798 505 794Z', '#24143c');
  const cloak = 'M500 622C508 628 517 638 519 652C520 662 517 667 524 673C534 682 537 698 540 718C543 740 548 756 554 770C545 768 540 774 533 777C526 772 520 780 511 782C502 776 494 784 486 781C478 775 472 780 464 776C458 772 454 774 447 770C454 754 458 738 461 718C464 698 467 682 477 673C483 667 480 662 481 652C483 638 492 628 500 622Z';
  b += shape(cloak, coat);
  b += line('M500 622C508 628 517 638 519 652C520 662 517 667 524 673C534 682 537 698 540 718C543 740 548 756 554 770', '#fff0cc', 4) + line('M500 622C492 628 483 638 481 652C480 662 483 667 477 673C467 682 464 698 461 718C458 738 454 754 447 770', '#ffdcc0', 4);
  b += line('M494 690C490 716 484 748 480 774M508 690C512 716 520 744 526 772', '#24143c', 4) + line('M500 634C499 644 499 654 500 662', '#5a3a78', 4);
  b += line('M556 652L562 796', '#3d2659', 5) + line('M530 712L557 704', '#3d2659', 9);
  // 風に流れるマフラー
  b += shape('M480 662Q500 676 520 662L523 674Q500 688 477 675Z', '#d9587a') + shape('M484 670C458 662 440 678 416 664C400 656 384 664 368 658C380 676 396 674 410 682C436 694 462 684 486 682Z', '#d9587a') + line('M480 676C458 672 440 686 414 672', '#a83a62', 3) + '</g>';
  // 舞う光の粒
  for (let i = 0; i < 120; i++) { const y = between(230, 930), x = between(0, 1000); if (Math.abs(x - 500) < 80 && y > 560) continue; b += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(between(1.4, 4.6))}" fill="#ffffff" opacity="${n(between(0.5, 1))}"/>`; }
  return {
    body: b,
    paint: { relief: 20, jitter: 9, layers: [{ r: 26, t: 0 }, { r: 12, t: 10 }, { r: 6, t: 11 }, { r: 3, t: 13 }, { r: 1.6, t: 18 }], flow: (x, y) => (y > 0.67 ? 0.05 : -0.1) },
    logo: {
      font: 'zen-antique', warp: 'flat', box: { x: 150, y: 78, w: 700, h: 92 },
      fill: [[0, '#5a3a78'], [1, '#7a4a80']],
      outlines: [{ color: '#fff1e2', width: 7 }],
    },
    title: { font: 'metamorphous', x: 500, y: 962, size: 28, color: '#4a2f68', outline: '#f0d6e0', outlineWidth: 4 },
  };
};
