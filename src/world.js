/* world.js: one set of 1,400 real blocks, eight shapes, raw WebGL2. See PLAN.md for the contract.
   Two small extra passes for the globe only: the photographic sphere, and the flags with their glow.
   All morphing, flight, shock and hover maths runs in the vertex shader; the CPU only sets uniforms. */
(function (root) {
'use strict';
const DATA={"gw": 42, "gh": 53, "tile": "___________________________________________________________________________________________________________________________________________________________________________________________J9d____________________________________444FFdFd9________________________________hXX4FFFFFdddx____________________________mUa355hffFFdxxd__________________________baW22MnnnCHfFdxx__________________________UeGzG22Mn7IHFdxx_________________________93GzzzG2MnCIHfxdx_________________________XWGzNzzGMnCIHfdd__________________________UezNNzzG2n7CHfdd9________________________9aGNNNzNG2MnCIiFd9________________________usorrjzGe33S7CH4F9________________________ssww3Kojraa53oKiF9_______________________dELewaKo2S3aE3wHiEHE_______________________KozGejzn7377WnIfIHE_______________________SjNNNNzn7WM2j7IfHH5_______________________5eNNzNzn7IMM735FHKd_______________________UwzNzeMKHC2W354FIh9_______________________XajNeSw3iKW7ahF4Kddd______________________UUwwE3S3ahEKi4d4Fx9_______________________Xba5SjjW33EE4Fdi4x9_______________________UmX4w2a5334FddF3aJ_________________________mbJXSWW3h9dddiohXd________________________mbJJX5E4J9ddFeu4XX_________________________bJJJmJ99ddFDp444XXX_______________________ZZ99JJ9ddFELTJ4444Xm______________________QD499JF4fhsu9J4444mmmU___________________LtW3aaKH5appJJJJbXXmmUUUm________________ykoe3G2MWWtQvJJbbZbAUUUUmXX_____________vvgkLjK2GGGLR1JbZZAgJgggUUmUUUUq________vvyvyktoSMGzLpugAAAAAbbJgggUUUUmmUZ______AgyvyPTQte2NNQsDggYggTg9bggggggUAZbJ_____vAyyyyPgRBo2NtL1yg8VVyg9JggggggggZJJ9_____AAyyvvgvL0k7NtpRgyvllbd9ggyyygggZJJJJ____6AvvvyvADBOOrtQQPycvyc99gyYYYvTgbJZZJ9____6AvvvyPTROOOBkBpyLLvyJ9ATvccccvAAAZ999____vAvvvygTQOOBk0kccLLEy9byPccccPTgZZJbbJ____APPPvvg80OOB0ORccYyv9JYcYccccgAbbZZbbb___6gPPPvvgROO00OkcYYcv9JcYccccvcAZAAZbZZb___6yPPPvPgpOO0OOucYYPvJccccccccAZgZbbZAZb___6yPPPvPvQOOOOQccccY1QBkBBuPccbAZZAAAZZZ___vyPPPPP8kOOOO1Yccc10O0BLL8APAJAAgAZZZZZ___yTPPPPP8BOOOQcYccguRucyTAgZgZJAAZbbZAAb___ygPPPPT8BOOOuYcccbccccyTgAAgb9ZAZZAAAZb___6TPPPPY8BOOBvcYcZPPygTgggAAZJdZZAggAZZZ___6gvPPcccBOOpvYcTJcYcyyggAZZbJdbAAZZAZAA___vTgPPPcckO08TPcbcyccyTgAZbbJ9dJZbbZZZAZ___vggPPPPcQOBYgYZJyvcvggAZbJJJ9ddZZAAAAAJ___vggPPPPPpOLcYP9TYccggAAbbJJ99dxbAgygggA___8ggyPPPgR0uTYJJYvTAAAAZbJJJ99dxbZZAAAZZ", "dep": "ZYWcefffdbVMegiiiihfcWMKKfhjklllkigbNKKKehklmnnnmljdNKKKhkmnoppoomlfNKKKfjlnppqqqpomhOKKKhlnpqrrrrqpojRNMjmoqrsttssrpnieYMgloqstuvvutsrpmidTimprtvwxwvutsqnjeWimpqsvxyxvtssqnkdWcimoqsvz0yvtsrqniTPOimprtw01zwusrqniROOimprtx01zwutrqniROOimortwz0yvutrpniROOiloqsvxywvtsrpnhROOhloqsuvwvutsqpmhROOOgknqsuvwvutrqolgROOejmprtvvvusrpnkfSONcimortuuutsqpmjfWMgkoqstuutrqolhcUNLdjnpstttsrpmjfZQNNgloqsssrpnkhcVQPPPOchlopqponkhdYTRRRQQQWchklmmljhdZVTTTSSRRRQTTWbeghhgecZWVVVUUUTTSSRRUUUUVYabbbZYXXXXXWWVVUUTTSSVVVWWWVVWWXXYYZZZZZYXXWWVVUTTSRQVVWWXXXXXWWXXYZabbbbaaZYYXXWVVUTSRQVWXXYYZZZYYYYZabccddccbbaZZYXXWVUTSRVWXYZZaaaaaZZZabcdeeeeedccbaZZYXWVUTRWXYZaabbbbbaaabceffggffeedcbbaZYXWVTSVXYZZabbccbbaaabceffgggfeedcbbaZYXWVUSVXYZZabbccbbaaabceffggffeedcbbaZYXWVUSVXYZZabbbcbbaaabcdefffffeedcbbaZYXWVUSVXYZZabbbcbbaaabcdefffffeddcbbaZYXWVUSUVXYZZabbbcbbaaabcdeffffeeddcbbaZYXWVUSUVXYZZabbbcbbaaabcdeeffeeeddcbbaZYXWVUSUVXYZZabbbcbbaaabcdeeeeeeedccbbaZYXWVUSUVXYZZabbbcbbaaabcdeeeeeeddccbbaZYXWVUSUVXYZZabbccbbaaabcdeeeeeeddccbbaZYXWVUSUVXYZZabbccbbaaabcddeeeedddccbbaZYXWVUSUVXYZZabbccbbbaabcddeeeedddccbbaZYXWVUSUVXYZZabbcccbbabbcddeeeedddccbbaZYXWVUSUVXYZZabbcccbbbbbcddeeeddddccbbaZYXWVUSUVXYZZabbccccbbbccddeeeddddccbbaZYXWVUSUVXYZZabbccccbbbcdddeeeddddccbbaZYXWVUSUVXYZZabbccccccccddeeeeddddccbbaZYXWVUS", "dmax": 0.76, "pal": "3b3d49eaeceea1735f7d74755846412a2221dbb1987c52438e614f282b337e5e53ccc8c6c5967ee9c7b3f9fbfc575a68d0d2d6a4a4aa91756c4a4d5945414585a28bb58e7d3935375e616f3437436e59542f313b636674191a1cbd9c8d45312a40434f463a37523d37c9a79adedfe2aebd8f3e3b3fb8866fccb5acbcbbbf394f4da2918cb4aaa9ddd6d689898e535662a184790f11114f535fe3baa4f4f7f899989ecea289886a62342e2f654f48515e66a77c6a7479801f2328", "M": 4500, "land": "AAAhIQkoCExAZEITiZmcSM1qZ8p73t__3ra3f_29vf9vantzUxOf3JTE5ielOzkJuczuXmZyE7ednLzs5WdnOzl52crO3nZys5OVnLjs5WcmOzlZycrMRHJic5ednKjk5GYrORk5ishOVGIyMxWUnJzk5SYjMRlZyMhMVmIykxeQnKzlZSYrIRlJyspOUlIyk5QUnKzlJScoKVlJSkpEUFKSg5SUrKClJQMpKUlBSkoWUhKSgJSUKCAlJVMJCUlASkoeEBKygISUKCAlZQUIKUhAQooSEBKSgIUUJCAhAQkICUBQQgoSEBCQoIUFJCghIUUICkhQQgKCFBKSoIAFJKioAUEACglQUAKCBFQAoIAFBCioAUECKgFRUAKAFFQCoKEVACgohUBCCiBQUQKAhBQCoCMFASgohUBCCgJQUQqAhBQAoiEFASioAUBCCgBQUAKAhBQAoCEFFCgogUBCCgBQUQKKFBQAomAFECiogUVICiBREQKKFERAoiIFECiIgUUAKiBREQqIFERAooIVECiAgUQOIiBRAQqIFEBAogIRECiAgUQCICBRAQiIFEBAoAMQECgAgEACACAQAYAABABAIAEAEAgAAAACBAAAAIAABABAAAEAAAAAAAACAAAAAIAAAAAgAAEAAAAAQAAAAAAAAAAAAAAgAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"};
const SIGN='0AnGVqSoSpSoRoSpRoRoSnRoRrTpSnRpSoSpRpSpSpSqSqTpSqTrSqTrTsVuXfxdxbxcxbxcxbwbxbxbxcwcxaxcxcxcwdxcydxcxgx 0AGFObQlQsVvYvZwbwawcwcwbwaxewdxexdwexexdwfxe 0F8Aqawawawawaxawbwawbxcwdxcxbwcxbxbw 0E6EWcQkPnRsVvYxersgxXuXuUsQlQb 0F6DxyfxijxumvXtTrSnQ 0HcDVPeQlTrTr 0I0ArZwavZwavZwavawawZvbxfwcxcwcxcwdxcwdxewix 0IsDVYwaxixxguVuVtUqR 0JaDqjxrtxgvZvWvYoRmQmQoRpRsTqTpRoQnRnQjPjPUsVtXvYvZvZwcxdwawYwZvbxbwfxfxixpuxivYtVsUsUtVrTlQmPmQnRoRrTsTpSoRnQmQmQhPTrWtYvYvZwavcxdwYvZvZwbwbwdxfxgxmvwlvZuVsVtVtWqSqTtUvaxhexjxpuwkwcwaxf 0NmEGxjvXvUwY 0Q_Atavawawavbwawavawawbvawbwbwcwcw 0PyECwbsVsUtWwfoukwptwlwcvYtVsV 1ArGWqTpRpSoRpSoRpSoRoRoSrToRnRpSpSpRpSpSpSqSqSqTpSqTqSrTsVvYfxcwcwcwbwcwcwbwbwcwcwcwbwbwdxcwdwcwdxcwewhx 1ALFMbQnQuWvYwawbxawcxdwZwcxdxdxdxexexdxexg 1FmCWtXqTnSoRnSmRjQlRVtUrXuYvZvZvcxcwZvXvZvbvbwcxdwfxlwtpwduXtVsVrTrTqT 1IRFmoRoSoRoRnRoRnRqTpSmRoRoSpRoSpSpRpSpSpSpSqTqTsUuXhxexdxdxcxcxdxbxcxcxcwdxcxcxdxcxcxcxcwdxeygxixmw 1HwENwawaxcxcxewbxdxcxexexexfyfxfxh 1JmDwqtrtpunvmwlwov 1MqCduWqRoRoRnQnQlPiPTrVtYvYvYvZwavcxcwYvYvawbwbxcwcxgxkwvnvauVsUsUsVsUpRqTtVwbxigxjwquwkwbwawc 1NfELwbuWuWvZ 1P9DQYwbxZwax 1PtD7wYuVtVwfkxgy 1QtD9vWvWwknwvqydwYxa 1S8DPYvZvdxmvwjwbwZvZxe 1TICgjm 1ULDTZubvcwbv 1T8D-vYtWtVvaqtlvrtwkwbuYtWtV';
const N = 1400, SLOTS = 16, SM = 1024, DIST = 5.4, PI = Math.PI, TAU = PI * 2;
const { sin, cos, min, max, abs, sqrt, floor, round, exp, hypot } = Math;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const C64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const hex = h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
const PIS = hex('DDE8C4'), BOT = hex('0C3A2D'), LEAF = hex('2E7D5B'), MAR = hex('F2B134'), PAPER = hex('FFFFFF'), MIST = hex('F3F6EC');
const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- small maths ---------- */
const norm = v => { const l = hypot(...v) || 1; return v.map(x => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const axis = (v, a) => { const s = sin(a / 2), n = norm(v); return [n[0] * s, n[1] * s, n[2] * s, cos(a / 2)]; };
const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qrot = (q, v) => { const t = cross(q, v).map(x => 2 * x), u = cross(q, t); return [v[0] + q[3] * t[0] + u[0], v[1] + q[3] * t[1] + u[1], v[2] + q[3] * t[2] + u[2]]; };
const face2 = (z, up = [0, 1, 0]) => {            // rotation that points local +z along z
  z = norm(z); let x = cross(up, z); if (hypot(...x) < 1e-3) x = [1, 0, 0]; x = norm(x); const y = cross(z, x);
  const m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], tr = m[0] + m[4] + m[8]; let s;
  if (tr > 0) { s = sqrt(tr + 1) * 2; return [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4]; }
  if (m[0] > m[4] && m[0] > m[8]) { s = sqrt(1 + m[0] - m[4] - m[8]) * 2; return [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]; }
  if (m[4] > m[8]) { s = sqrt(1 + m[4] - m[0] - m[8]) * 2; return [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s]; }
  s = sqrt(1 + m[8] - m[0] - m[4]) * 2; return [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s];
};
const rndq = r => axis([r() - .5, r() - .5, r() - .5], r() * TAU);
const I = [0, 0, 0, 1];
/* extra block fields: k kind (1 wind, 2 travelling pulse, 4 portrait tile, 5 drifting, 6 globe land, 7 flight path, 8 tower floor, 9 landing block, 10 growth line, 11 signature gold, 12 signature base), f phase 0..1.
   From kind 7 up, g is a second number for the shader (path phase, tower travel, arrow head) and not a glow. */
/* lat, lon, flag offset right and up (in the plane of the screen), flag width. Dhaka first: every path starts there. Order = order in flags.webp */
const PINS = [[23.8, 90.4, 0, .235, .33], [21.5, 78.5, -.17, -.12, .22], [24.4, 54.4, -.04, .17, .22], [36, 139.2, .19, .03, .22], [51, 10.4, 0, .18, .22], [39, -98, .05, .19, .22], [14.6, 121, .17, -.05, .22], [14.6, 101, .03, -.2, .22], [-25, 134, 0, .18, .22], [36.6, 127.8, -.08, .19, .22], [22.5, -102, -.06, -.18, .22]];
const geoDir = (la, lo) => { la *= PI / 180; lo *= PI / 180; return [cos(la) * sin(lo), sin(la), cos(la) * cos(lo)]; };
const GY = 1.24, CP = 3.3, LP = 4.4;            // globe centre height, city wave and growth line periods in seconds

/* ---------- shapes ---------- */
const FW = 1.84, FH = 2.3, FY = FH / 2;
let numText = '14+';
const G = { a: '.#######.', b: '#########', c: '###...###', d: '......###', e: '###......', f: '..######.', h: '########.', i: '..###', j: '.####', k: '#####', m: '....#####', n: '..#####..', o: '#####....', p: '.....####', q: '.....###.', r: '....####.', s: '....###..', t: '...####..', u: '...###...', v: '.########', x: '........', y: '...##...', z: '########' };
const DIG = { 0: 'abbccccccbba', 1: 'ijkkiiiiiiii', 2: 'abbddmnoebbb', 3: 'abbdfffddbba', 4: 'cccccbbbdddd', 5: 'bbbehbbddbba', 6: 'abbehbbccbba', 7: 'bbbdpqrstuuu', 8: 'abbccaaccbba', 9: 'abbccbbvdbba', '+': 'xxyyyzzyyyxx' };
const S = {
  face(N, r) {
    const o = [], { gw, gh } = DATA, tw = FW / gw, th = FH / gh, pal = DATA.pal.match(/.{6}/g).map(hex), id = (i, j) => i < 0 || i >= gw || j < 0 ? -1 : j >= gh ? 0 : C64.indexOf(DATA.tile[j * gw + i]);
    let n = 0; const rim = [];
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const c = id(i, j); if (c === 63) continue;
      let z = C64.indexOf(DATA.dep[n++]) / 63 * DATA.dmax;
      let e = 0, e2 = 0; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) { const t = id(i + a, j + b); if (t === 63) { e2 = 1; if (abs(a) + abs(b) < 2) e = 1; } }
      const eyes = i > 9 && i < 30 && j > 9 && j < 30, back = -.12 - z * .55;
      z += (r() - .5) * (eyes ? .008 : j > 30 ? .05 : .02);
      const X = (i + .5) * tw - FW / 2, Y = FH - (j + .5) * th - FY, k = (DIST - z) / DIST, d = z - back;
      if (e && i && i < gw - 1) rim.push([X, Y, z, pal[c]]);
      if (i > 35 && j > 24 && r() < (i - 35) / 6.5) {   // the photo is cropped at his sleeve: let that edge break into blocks
        if (r() < .55) o.push({ p: [X + r() * .16 + .02, Y + FY + (r() - .3) * .12, -r() * .2], s: [tw * .8, tw * .8, tw * .8], q: rndq(r), c: r() < .2 ? MAR : r() < .3 ? LEAF : pal[c], g: 0, k: 5, f: r() });
        continue;
      }
      o.push({ p: [X * k, Y * k + FY, z - d / 2], s: [tw * k, th * k, d], q: I, c: pal[c], g: 0, k: 4, f: e2 * .9 });
    }
    const near = rim.filter(b => b[1] > -.12 && b[1] < .95);     // a few loose blocks lift off the shoulders and hair into the empty corners, behind his face
    for (let i = 0, k = 0; i < 38 && k < 900 && o.length < N; k++) {
      const [X, Y, z, c] = near[floor(r() * near.length)], l = r() ** 1.6, x = X + (X < 0 ? -1 : 1) * (.05 + l * .2), y = Y + FY + .05 + l * .3, s = tw * mix(.8, .32, l), u = r();
      if (abs(x) > .88 || y > 2.2 || rim.some(b => hypot(x - b[0], y - FY - b[1]) < s * .5 + tw * .7) || abs(x) < .3) continue;
      i++; o.push({ p: [x, y, -.1 - r() * .3], s: [s, s, s], q: rndq(r), c: u < .12 ? MAR : u < .45 ? LEAF : c, g: 0, k: 5, f: r() });
    }
    return o;
  },
  num(N, r) {
    const cells = []; let w = 0;
    for (const ch of numText) { const g = DIG[ch]; if (!g) continue; const rows = [...g].map(k => G[k]);
      rows.forEach((s, y) => [...s].forEach((v, x) => v === '#' && cells.push([w + x, 11 - y, ch === '+']))); w += rows[0].length + 1.4; }
    w -= 1.4; const u = min(1.6 / 12, 3.1 / w), dp = clamp(floor(N / max(1, cells.length)), 2, 4), o = [];
    for (const [x, y, plus] of cells) for (let d = 0; d < dp; d++) {
      const t = r(), c = plus ? lerp3(MAR, [255, 205, 110], t * .3) : t > .982 && (d === 0 || d === dp - 1) ? MAR : lerp3(BOT, LEAF, (d ? .42 : .1) + t * .14);
      o.push({ p: [(x + .5 - w / 2) * u, (y + .5) * u, (dp / 2 - d - .5) * u + (r() - .5) * u * .16 * (d === 0)], s: [u, u, u], q: I, c, g: 0 });
    }
    for (let i = 0; i < 26 && o.length < N; i++) { const s = u * (.35 + r() * .4), a = r() * TAU, l = .12 + r() * .34, x = (r() - .5) * w * u * .92;
      o.push({ p: [x + cos(a) * .1, s / 2, (r() < .7 ? 1 : -1) * (dp / 2 * u + l)], s: [s, s, s], q: axis([0, 1, 0], a), c: r() < .4 ? MAR : r() < .5 ? LEAF : BOT, g: 0 }); }
    return o;
  },
  city(N, r) {
    const nx = 13, nz = 7, u = .157, H = .054, o = [], T = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const t = i / (nx - 1) * .84 + (1 - j / (nz - 1)) * .16; T.push([i, j, 1 + round(33 * t ** 2.3 * (.8 + r() * .3)), t]); }
    const top = T.slice().sort((a, b) => b[2] - a[2]).slice(0, 5);
    for (const a of T) { const [i, j, h, t] = a, x = (i - (nx - 1) / 2) * u, z = (j - (nz - 1) / 2) * u, v = r(), b = u * (.6 + r() * .12), tint = clamp(t * 1.1 + (v - .5) * .22, 0, 1), base = tint < .5 ? lerp3(PAPER, lerp3(LEAF, PIS, .25), tint * 2) : lerp3(lerp3(LEAF, PIS, .25), BOT, tint * 2 - 1);
      const f = .02 + i / nx * .6 + j * .03 + r() * .1, g = min(h - .4, 1.2 + h * .26) * H;                                          // when the wave gets here, and how far the tower travels
      o.push({ p: [x, .012, z], s: [u * .985, .024, u * .985], q: I, c: lerp3(PIS, LEAF, .3), g: 0 });
      const wd = k => b * (h > 12 && k > h * .86 ? .55 : h > 9 && k > h * .62 ? .8 : 1);
      for (let k = 0; k < h; k++) o.push({ p: [x, .024 + (k + .5) * H - (k ? 0 : .03), z], s: [wd(k), H * .84 + (k ? 0 : .06), wd(k)], q: I, c: base, g, k: 8, f });
      if (top.includes(a) || (i + j * 5) % 4 === 1) { const w = max(wd(h) * .82, .062); o.push({ p: [x, .024 + h * H + w * .38, z], s: [w, w * .8, w], q: I, c: top.includes(a) || (i * 3 + j) % 2 ? MAR : base, g, k: 9, f }); }
    }
    const at = t => [-1.06 + 2.02 * t, .2 + 1.92 * t ** 2.1, .62], n = 54;                                                         // same curve as in the shader
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, a = at(i / n), b = at((i + 1) / n), d = b.map((v, k) => v - a[k]); o.push({ p: at(t), s: [.03, .03, hypot(...d) * 1.08], q: face2(d), c: MAR, g: 0, k: 10, f: t * .97 }); }
    const e = at(1), d = norm([2.02, 1.92 * 2.1, 0]);
    for (const [a, b, l] of [[.6, .05, .17], [-.6, .05, .17], [0, -.02, .1]]) { const c = cos(a), z = sin(a), v = [d[0] * c - d[1] * z, d[0] * z + d[1] * c, 0]; o.push({ p: e.map((k, i) => k + d[i] * b - v[i] * l / 2), s: [.045, .045, l], q: face2(v), c: MAR, g: 1, k: 10, f: .98 }); }
    return o;
  },
  net(N, r) {
    const L = [4, 6, 7, 6, 3], o = [], nodes = L.map((n, l) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + l * .5 + (l > 3) * .9, R = n < 4 ? .42 : .6 + .1 * (n - 4), inn = n > 5 && i === 0;
      return [(l - 2) * .54, 1.05 + (inn ? 0 : sin(a) * R), inn ? 0 : cos(a) * R]; }));
    nodes.forEach((c, l) => c.forEach(([x, y, z]) => { const s = .112, hot = l === 4 || r() < .12;
      for (let i = 0; i < 8; i++) o.push({ p: [x + (i & 1 ? 1 : -1) * s / 2, y + (i & 2 ? 1 : -1) * s / 2, z + (i & 4 ? 1 : -1) * s / 2], s: [s, s, s], q: I, c: hot ? MAR : i % 3 ? PAPER : PIS, g: hot ? .35 : .12, k: 2, f: .999 - l * .2 }); }));
    const links = []; for (let l = 0; l < 4; l++) nodes[l].forEach(a => nodes[l + 1].map(b => [hypot(a[1] - b[1], a[2] - b[2]), a, b, l]).sort((p, q) => p[0] - q[0]).slice(0, 4).forEach(e => links.push(e)));
    const seg = floor((N - o.length) / links.length);
    links.forEach(([, a, b, l]) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = hypot(...d), q = face2(d), off = floor(r() * 3) * .2 + r() * .06;
      for (let i = 0; i < seg; i++) { const t = (.11 + (len - .22) * (i + .5) / seg) / len; o.push({ p: a.map((v, k) => v + d[k] * t), s: [.015, .015, (len - .2) / seg], q, c: lerp3(LEAF, PIS, .55), g: 0, k: 2, f: (1 - (l + t) * .2 + off) % 1 }); } });
    return o;
  },
  globe(N, r) {
    const o = [], M = DATA.M, P = PINS.map(p => geoDir(p[0], p[1])), D = P[0], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const put = (n, h, s, c, x = {}) => o.push({ p: [n[0] * h, n[1] * h + GY, n[2] * h], s, q: face2(n), c, g: 0, ...x });
    P.slice(1).forEach((E, i) => { const w = Math.acos(clamp(dot(D, E), -1, 1)), m = max(9, round(w / .05)), up = .05 + .19 * (1 - exp(-w * 1.5)), ph = i * .37 % 1;
      const at = t => { const a = sin((1 - t) * w) / sin(w), b = sin(t * w) / sin(w), h = 1.004 + up * (4 * t * (1 - t)) ** .8; return D.map((v, k) => (v * a + E[k] * b) * h); };
      for (let k = 0; k < m; k++) { const a = at(k / m), b = at((k + 1) / m), d = b.map((v, j) => v - a[j]), p = at((k + .5) / m); o.push({ p: [p[0], p[1] + GY, p[2]], s: [.013, .013, hypot(...d) * 1.12], q: face2(d, p), c: lerp3(PAPER, MAR, .12), g: ph, k: 7, f: (k + .5) / m * .98 }); } });
    const L = []; for (let i = 0; i < M; i++) if (C64.indexOf(DATA.land[floor(i / 6)]) >> (5 - i % 6) & 1) L.push(i);
    const keep = min(1, (N - o.length) / L.length);
    for (let j = 0, e = 0; j < L.length; j++) { e += keep; if (e < 1) continue; e -= 1; const i = L[j];
      const y = 1 - 2 * (i + .5) / M, a = i * 2.399963229728653, R = sqrt(1 - y * y), lon = (a + PI) % TAU - PI, n = [R * sin(lon), y, R * cos(lon)], h = .02 + r() * .01, dry = exp(-(((abs(y) - .4) / .15) ** 2)) * (y < 0 ? n[0] > .4 : lon > -.4 && lon < 1.25), c = dot(n, D);
      put(n, 1 + h / 2 - .01, [.0495, .0495, h], c > .9988 ? MAR : y > .93 ? PAPER : lerp3(lerp3(LEAF, BOT, r() * .45), [226, 214, 160], dry * (.45 + r() * .3)), { k: 6, f: Math.acos(clamp(c, -1, 1)) / PI * .98 }); }
    return o;
  },
  tree(N, r) {
    const o = [], bark = [hex('7A5B3E'), hex('8C6B4A'), hex('69492F')], soil = [hex('4A3A2C'), hex('5A4735'), hex('3E3327')];
    for (let R = 0, n = 1; R < 6; R++, n = R * 6) for (let i = 0; i < n; i++) { const a = i / n * TAU + R, l = R * .105, h = .07 + r() * .03 - R * .006; o.push({ p: [cos(a) * l, h / 2, sin(a) * l], s: [.1, h, .1], q: axis([0, 1, 0], -a), c: R > 4 && r() < .6 ? lerp3(LEAF, PIS, r() * .4) : soil[floor(r() * 3)], g: 0 }); }
    for (let k = 0; k < 13; k++) { const y = .1 + k * .068, w = .125 * (1.5 - k * .055 - (k > 2 ? .2 : k * .07)); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + k * .5, l = w * .55; o.push({ p: [cos(a) * l + k * k * .0004, y, sin(a) * l], s: [w * .72, .074, w * .8], q: axis([0, 1, 0], -a), c: bark[floor(r() * 3)], g: 0 }); } }
    const blob = [[0, 1.78, 0, .42], [.05, 1.42, .1, .46], [-.3, 1.6, .12, .3], [.3, 1.62, -.02, .3], [0, 1.58, -.32, .3]]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .4, l = .52 + (i % 2) * .07; blob.push([cos(a) * l, 1.28 + (i % 3) * .12, sin(a) * l, .33 + (i % 2) * .05]); }
    blob.slice(5).forEach(([x, y, z]) => { const a = [.02, .82, 0], b = [x * .9, y - .1, z * .9], d = b.map((v, k) => v - a[k]), len = hypot(...d), q = face2(d); for (let i = 0; i < 7; i++) { const t = i / 7, w = mix(.085, .04, t); o.push({ p: a.map((v, k) => v + d[k] * t), s: [w, w, len / 6], q, c: bark[i % 3], g: 0 }); } });
    const fruit = 18, left = N - o.length - fruit, area = blob.reduce((s, b) => s + b[3] ** 2, 0), inside = (p, j, m) => blob.some((b, i) => i !== j && hypot(p[0] - b[0], p[1] - b[1], p[2] - b[2]) < b[3] * m);
    const pts = []; blob.forEach((b, j) => { const n = round(1500 * b[3] ** 2 / area); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, R = sqrt(1 - y * y), d = [R * cos(a), y, R * sin(a)], h = b[3] * (.93 + r() * .12), p = [b[0] + d[0] * h, b[1] + d[1] * h, b[2] + d[2] * h]; if (!inside(p, j, .9)) pts.push([p, d]); } });
    const step = max(1, pts.length / left);
    for (let i = 0; i < pts.length && o.length < N - fruit; i += step) { const [p, d] = pts[floor(i)], t = clamp((p[1] - .95) / 1.2 + (r() - .5) * .35, 0, 1), s = .078 + r() * .034;
      o.push({ p, s: [s, s, .034], q: qmul(face2(norm(d.map(v => v + (r() - .5) * .8))), axis([0, 0, 1], r() * TAU)), c: t < .5 ? lerp3(lerp3(BOT, LEAF, .45), LEAF, t * 2) : lerp3(LEAF, hex('A9CB6B'), (t - .5) * 1.7), g: 0, k: 1, f: r() }); }
    for (let i = 0; i < fruit; i++) { const [p, d] = pts[floor((i + .5) / fruit * pts.length)]; o.push({ p: [p[0] + d[0] * .045, p[1] + d[1] * .045 - .02, p[2] + d[2] * .045], s: [.085, .085, .085], q: rndq(r), c: MAR, g: 0, k: 1, f: r() }); }
    return o;
  },
  heap(N, r) {
    const o = [], n = 44, W = 2.9, hm = new Float32Array(n * n), P = [BOT, LEAF, LEAF, PIS, MIST, lerp3(LEAF, BOT, .5), lerp3(LEAF, PIS, .5), hex('8FB7C4')];
    for (let i = 0; i < N; i++) { const s = .062 + r() ** 2 * .075, far = r() < .035; let best;
      for (let k = 0; k < 5; k++) { const a = r() * TAU, l = far ? .8 + r() * .25 : .78 * sqrt(r()) * sqrt(r()) * 1.15, x = cos(a) * l * 1.12, z = sin(a) * l, cx = floor((x / W + .5) * n), cz = floor((z / W + .5) * n); let h = 0, m = 0;
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const v = hm[(cz + b) * n + cx + a] || 0; m = max(m, v); h += v / 9; }
        const y = mix(h, m, .5) + l * .12; if (!best || y < best[3]) best = [x, z, mix(h, m, .5), y, cx, cz]; }
      const [x, z, h, , cx, cz] = best, flat = h < .02; hm[cz * n + cx] = h + s * .82; for (const d of [1, -1, n, -n]) hm[cz * n + cx + d] = max(hm[cz * n + cx + d] || 0, h + s * .3);
      const t = r(), g = r() < .3 ? [s * 1.7, s * .6, s] : [s, s, s];
      o.push({ p: [x, h + (flat ? g[1] / 2 : s * .55), z], s: g, q: flat ? axis([0, 1, 0], r() * TAU) : qmul(axis([r() - .5, 0, r() - .5], (r() - .5) * 1.9), axis([0, 1, 0], r() * TAU)), c: t < .06 ? MAR : P[floor(r() * P.length)], g: 0 }); }
    return o;
  },
  sign(N, r) {
    const o = [], k = 2.9 / 1430, S = SIGN.split(' ').map(t => { const v = [...t.slice(1)].map(c => C64.indexOf(c)), l = +t[0]; let x = v[0] * 64 + v[1], y = v[2] * 64 + v[3]; const p = [[x, y]]; for (let i = 4; i < v.length; i += 2) p.push([x += v[i] - 32, y += v[i + 1] - 32]); return p.map(([x, y]) => [(x + (l ? -735 : -650)) * k, (815 - y - l * 398) * k]); });
    const D = S.map(p => { const o = []; for (let i = 0; i < p.length - 1; i++) { const q = [p[max(0, i - 1)], p[i], p[i + 1], p[min(p.length - 1, i + 2)]]; for (let j = 0; j < 8; j++) { const t = j / 8; o.push([0, 1].map(d => .5 * (2 * q[1][d] + (q[2][d] - q[0][d]) * t + (2 * q[0][d] - 5 * q[1][d] + 4 * q[2][d] - q[3][d]) * t * t + (3 * q[1][d] - q[0][d] - 3 * q[2][d] + q[3][d]) * t ** 3))); } } o.push(p[p.length - 1]); return o; });
    const len = D.map(p => p.reduce((s, a, i) => i ? s + hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) : 0, 0)), all = len.reduce((a, b) => a + b), step = all / (N / 2 - D.length); let run = 0;
    D.forEach((p, j) => { const n = max(1, round(len[j] / step)), u = len[j] / n, at = []; let s = 0, g = 0; for (let i = 1; i < p.length; i++) { const l = hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); while (g <= n && g * u <= s + l + 1e-6) { const t = l ? (g * u - s) / l : 0; at.push([mix(p[i - 1][0], p[i][0], t), mix(p[i - 1][1], p[i][1], t)]); g++; } s += l; }
      for (let i = 0; i < at.length - 1; i++) { const a = at[i], b = at[i + 1], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2 + .1, q = axis([0, 0, 1], Math.atan2(b[1] - a[1], b[0] - a[0])), f = (run + (i + .5) * u) / all * .985, L = hypot(a[0] - b[0], a[1] - b[1]);
        o.push({ p: [x, y, 0], s: [L + .03, .053, .09], q, c: lerp3(BOT, LEAF, .12), g: 0, k: 12, f }, { p: [x, y, .065], s: [L + .028, .031, .05], q, c: lerp3([206, 138, 38], [240, 188, 84], clamp((y - .1) / 1.6, 0, 1)), g: 0, k: 11, f }); } run += len[j]; });
    return o;
  }
};
/* yaw, pitch in radians; sw sway size, sp sway speed; home: springs back after a drag; ball: solid core radius */
const VIEW = {
  face: { yaw: 0, pitch: 0, sw: .024, sp: .6, home: 1, pad: .02 }, num: { yaw: .36, pitch: .2, sw: .1, sp: .4 }, city: { yaw: -.5, pitch: .34, sw: .3, sp: .52 },
  net: { yaw: -.5, pitch: .16, sw: .3, sp: .3 }, globe: { yaw: -1.578, pitch: .34, sw: 0, sp: 0, ball: .975, by: GY, spin: TAU / 18, fit: 2.46 }, tree: { yaw: .3, pitch: .15, sw: .25, sp: .25 },
  heap: { yaw: .5, pitch: .42, sw: .1, sp: .25 }, sign: { yaw: -.24, pitch: .1, sw: .17, sp: .62, home: 1 }
};

/* ---------- shaders ---------- */
// how much of the photo shows here (0 blocks, 1 photo): opens from Dhaka outward, and breaks open where somebody taps
const WAVE = `float wv(float f,vec3 P){float z=smoothstep(0.,.12,E*1.13-f);for(int i=0;i<3;i++){float a=so[i].w;if(a<0.||a>1.4)continue;vec3 w=P+vec3(0,by,0)-so[i].xyz;w-=dot(w,sd[i].xyz)*sd[i].xyz;z*=1.-smoothstep(.33,.25,length(w))*smoothstep(0.,.07,a)*smoothstep(1.35,.8,a);}return z;}
`;
const VS = `#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 c;layout(location=1)in vec3 n;
uniform highp sampler2D D;uniform int A,B;uniform float T,tm,live,ball,by,dist;uniform mat4 M;uniform vec3 eye,ld;uniform float sm;
uniform vec4 so[3];uniform vec4 sd[3];uniform vec4 ho;uniform float E;uniform vec3 hd;uniform vec2 fs;
out vec3 vN,vP;out vec3 vC;out vec4 vU;out vec3 vX;flat out float vK;uniform float phs;
struct K{vec3 p,s,c,o;vec4 q;float g,f;int k;};
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 mul(vec4 a,vec4 b){return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz));}
vec4 ax(vec3 a,float t){return vec4(normalize(a)*sin(t*.5),cos(t*.5));}
float H(float x){return fract(sin(x*127.1+3.7)*43758.5453);}
vec3 gc1(float t){return vec3(-1.06+2.02*t,.2+1.92*pow(t,2.1),.62);}
float sl(float t){return 1.92*2.1*pow(max(t,.001),1.1)/2.02;}
float r(float x){return H(floor(x*997.));}
${WAVE}K get(int S){ivec2 a=ivec2(gl_InstanceID,S*4);vec4 x=texelFetch(D,a,0),y=texelFetch(D,a+ivec2(0,1),0),z=texelFetch(D,a+ivec2(0,3),0);K o;
o.p=x.xyz;o.g=x.w;o.s=y.xyz;o.q=texelFetch(D,a+ivec2(0,2),0);int u=int(y.w);o.c=vec3(u>>16,(u>>8)&255,u&255)/255.;o.o=z.xyz;o.k=int(floor(z.w));o.f=fract(z.w);float f=o.f*6.2832;
if(o.k==1){float a=live*o.p.y*o.p.y*.007;o.p+=vec3(sin(tm*1.1+o.p.z*1.5)*1.6+sin(tm*2.3+f)*.6,sin(tm*1.9+f)*.5,cos(tm*.9+o.p.x*1.5))*a;o.q=mul(o.q,ax(vec3(1,.4,0),live*.16*sin(tm*2.1+f+o.p.x*3.)));}
else if(o.k==2){float h=fract(o.f+tm*.16*live);h=smoothstep(.84,.97,h)*(1.-smoothstep(.97,1.,h));o.g+=h;float w=h*step(o.s.x,.03)*step(.03,o.s.z);o.s.xy*=1.+smoothstep(.05,.3,w)*2.;o.c=mix(o.c,vec3(1.,.76,.28),w);}
else if(o.k==4&&o.f>.5){float z=mix(.14,o.s.z,smoothstep(0.,.14,phs));o.p.z+=(o.s.z-z)*.5;o.s.z=z;}
else if(o.k==5){o.p+=live*.022*vec3(sin(tm*.6+f),sin(tm*.8+f*3.),cos(tm*.5+f*2.))*step(.06,o.p.y);o.q=mul(o.q,ax(vec3(1,f,.3),live*.25*sin(tm*.4+f)));}
else if(o.k==6){float z=wv(o.f/.98,o.p-vec3(0,by,0));o.g+=z*(1.-z)*1.5;o.p-=vec3(0,by,0);o.p*=1.-.03*z;o.p.y+=by;o.s*=1.-z;}
else if(o.k==7){float d=fract(tm*.24+o.g)*1.5-o.f/.98,w=smoothstep(-.03,0.,d)*exp(-max(d,0.)*7.)*live,b=smoothstep(.045,0.,abs(d-.02))*live;o.s.xy*=1.+w*.7+b*2.4;o.c=mix(o.c,vec3(1.,.72,.2),w);o.g=.16+w*.5+b*.4;}
else if(o.k==8||o.k==9){float u=fract(tm/${CP}-o.f),L=mix(1.,smoothstep(0.,.1,u-.26)*(1.+.16*sin(3.1416*clamp((u-.36)/.2,0.,1.))*(1.-u))*(1.-smoothstep(.72,1.,u)),live),y=(L-1.)*o.g-live*.022*exp(-pow((u-.25)/.03,2.));
o.p.y+=y;if(o.k==9&&live>.5){float v=clamp(1.-u/.24,0.,1.),z=v*v;float m=.75+.35*r(o.f);o.p+=vec3(-.5*v*clamp(o.p.x*.6+.6,0.,1.),clamp(2.1-o.p.y,.1,.75)*(.15*v+.85*z)*m,.3*v);o.q=mul(o.q,ax(vec3(.6,1,.3),v*5.));o.s*=smoothstep(1.,.93,u)*smoothstep(0.,.05,u);o.g=.25*v;}else{o.g=0.;if(o.k==8){o.c*=1.+.5*live*smoothstep(.24,.34,u)*smoothstep(.62,.4,u);o.s*=smoothstep(-.09,-.03,o.p.y-o.s.y*.5);}}}
else if(o.k==10){float c=fract(tm/${LP}),h=mix(1.,1.-pow(1.-min(c/.5,1.),2.2),live),l=smoothstep(.8,1.,c)*live;if(o.g>.5){vec3 e=gc1(1.),d=gc1(h)-e;float a=atan(sl(h))-atan(sl(1.));vec4 k=ax(vec3(0,0,1),a);o.p=e+d+rot(k,o.p-e);o.q=mul(k,o.q);o.s*=smoothstep(1.,.9,l)*smoothstep(0.,.04,h);}else{float x=o.f/.97;o.s*=smoothstep(h+.004,h-.004,x)*smoothstep(l-.01,l+.03,x);}o.g=.22+live*.5*smoothstep(.1,0.,h-o.f)*step(h,.995);}
else if(o.k>10){float x=o.f/.985,h=fract(tm*.14)*1.2-.06-x,w=live*(exp(-h*h*24000.)+.55*step(0.,h)*exp(-h*26.));o.p.z+=live*.016*sin(tm*1.3+o.p.x*2.2);if(o.k==11){o.g=w*1.5;o.c=mix(o.c,vec3(1.,.95,.78),min(1.,w));o.s.yz*=1.+w*.16;}else o.g=w*.1;}
return o;}
void main(){
if(ball>0.){vec3 P=vec3(0,by,0)+c*ball;vN=c;vP=P;vK=0.;vC=vec3(.55,.76,.83);vU=vec4(0,0,0,1);vX=vec3(0);gl_Position=M*vec4(P,1);return;}
float id=float(gl_InstanceID),r=H(id),gr=H(floor(id/28.)+9.),su=fract(id/28.);
K a=get(A),b=a;float e=0.,h=0.;vec3 p=a.p,s=a.s;vec4 q=a.q;
if(A!=B&&T>0.){b=get(B);
float dl=.62*clamp(a.p.x*.4+.5,0.,1.)+gr*.18+su*.12+.08*clamp(b.p.y*.45,0.,1.);if(b.k>10)dl=b.f;float u=clamp((T-dl*.6)/.4,0.,1.);
e=u*u*u*(u*(u*6.-15.)+10.);h=sin(3.14159*u)*live;float o=live*.035*sin(3.14159*clamp((u-.72)/.28,0.,1.));
p=mix(a.p,b.p,e+o);float dd=length(b.p-a.p);
float w=h*(.25+.5*gr)*(gr>.5?1.:-1.),C=cos(w),W=sin(w);p.xz=mat2(C,-W,W,C)*p.xz*(1.+h*(.08+.22*gr));
p.y+=h*(.06+.32*gr+.1*dd);p+=h*.05*vec3(sin(id*1.7),cos(id*2.3),sin(id*3.1));
float cu=.03+.03*r;s=mix(mix(a.s,b.s,e),vec3(cu),min(1.,h*(a.k==4||b.k==4?3.:1.5))*.9);
if(a.k==4)p.z+=(a.s.z-s.z)*.5*(1.-e);vec4 bq=dot(a.q,b.q)<0.?-b.q:b.q;q=normalize(mix(a.q,bq,e));
if(b.k==11)b.g+=smoothstep(.6,.9,u)*smoothstep(1.,.94,u)*.9;if(h>0.)q=mul(q,ax(vec3(gr-.5,.6,H(gr*7.)-.5),6.28318*(1.-u)*(1.-u)*(1.+floor(gr*2.))*step(.001,u)*-1.));}
float ph=(a.k==4?1.-e:0.)+(b.k==4&&A!=B?e:0.);float ov=1.+.13*ph*(1.-smoothstep(0.,.2,phs));vK=0.;float sh=0.;vec3 te=normalize(eye-p);
for(int i=0;i<3;i++){float ag=so[i].w;if(ag<0.||ag>1.4)continue;vec3 w=p-so[i].xyz,pr=w-dot(w,sd[i].xyz)*sd[i].xyz;float d=length(pr),R=sd[i].w,t=ag-d*.22;if(t<0.)continue;
float k=t/.17*exp(1.-t/.17)*exp(-d*d/(R*R))*smoothstep(1.4,.95,ag);if(ph>.5){vec2 z=(a.k==4?a.p:b.p).xy;bool fx=(abs(z.x+.1)<.34&&abs(z.y-1.58)<.14)||(abs(z.x+.12)<.17&&abs(z.y-1.4)<.21);k*=fx?0.:step(.45,r)*.85;pr*=.4;s.xy*=1.+.5*min(1.,k*2.);}sh+=k;
p+=(pr/(d+.06)*.4+te*(.3+1.5*r)+vec3(r-.5,.4*gr,H(id+.3)-.5)*(ph>.5?.3:1.1))*k*.8;if(s.z>s.x*1.2&&(a.k==4||b.k==4)){float nz=mix(s.z,s.x,min(1.,k*4.));p+=rot(q,vec3(0,0,(s.z-nz)*.5));s.z=nz;}q=mul(q,ax(vec3(r-.5,.3,gr-.5),k*(1.+3.*r)*(ph>.5?.55:1.)));p.y=max(p.y,min(p.y+k,min(s.x,min(s.y,s.z))*.5));}
if(ho.w>0.){vec3 w=p-ho.xyz;w-=dot(w,hd)*hd;float k=exp(-dot(w,w)/.028)*ho.w;p+=te*k*(.09+.05*r);}
vec3 vd=sm>.5?ld:eye-p;vd=rot(vec4(-q.xyz,q.w),vd);vec3 sg=mix(vec3(-1),vec3(1),step(vec3(0),vd));
if(sm<.5&&ph>.5&&h<.3&&sh<.1)sg.xy=mix(vec2(-1),vec2(1),step(vec2(0),eye.xy-vec2(0,fs.y*.5)));vec3 hs=s*.5;hs.xy*=mix(ov,1.,min(1.,sh*4.));float bv=min(min(hs.x,min(hs.y,hs.z))*.34,.012)*(1.-ph*.68);if((e<.5?a.k:b.k)>10)bv*=.15;if(sm>.5)bv=0.;
vec3 l=c*sg*(hs-bv)+n*sg*bv,N=n*sg,P=p+rot(q,l);
K f=a;if(a.k!=4)f=b;vec3 F;
if(ph>0.){vec3 fh=f.s*.5;fh.xy*=ov;float fb=min(min(fh.x,min(fh.y,fh.z))*.34,.012)*.32;F=f.p+c*sg*(fh-fb)+n*sg*fb;F.y-=fs.y*.5;
float ra=(dist-F.z)/(dist-f.p.z-fh.z)-1.;F.xy*=1.+ra;P+=rot(q,vec3((F.xy/(1.+ra))*ra,0))*ph*(1.-h)*(1.-min(1.,sh*4.));}
vN=rot(q,N);vP=P;gl_Position=M*vec4(P,1);
vC=mix(a.c,b.c,e);
vec3 oc=mix(a.o,b.o,e)*(1.-h);
vU=vec4(0,0,0,1.);vX=vec3(mix(a.g,b.g,e),mix(a.k==11?1.:0.,b.k==11?1.:0.,e),0);
if(ph>0.&&sm<.5){F.xy*=dist/(dist-F.z);
vU.xy=vec2(F.x/fs.x+.5,.5-F.y/fs.y);vU.z=ph*step(.5,sg.z)*(n.z>.5?1.:.84*(1.-smoothstep(0.,.35,phs)));vX.y=f.f>.4?1.:0.;vK=f.f>.4&&ph>.98&&sh<.02&&phs<.01+r*.12?1.:0.;}
vU.w=1.-clamp(max(dot(vN,oc),0.)*1.15+length(oc)*.18,0.,.8);
vX.z=smoothstep(.0,.35,P.y);
}`;
const FSH = `#version 300 es
void main(){}`;
const LIT = `#version 300 es
precision highp float;precision highp sampler2DShadow;
uniform sampler2DShadow Z;uniform mat4 LM;uniform vec3 ld,eye,gc;uniform float se,gr,alphaG;
float ign(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}
float shd(vec3 P,float rad,int K){vec4 q=LM*vec4(P,1);vec3 s=q.xyz*.5+.5;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.)return 1.;float o=0.,a=ign()*6.2832;
for(int i=0;i<K;i++){float r=sqrt((float(i)+.5)/float(K))*rad;o+=texture(Z,vec3(s.xy+r*vec2(cos(a),sin(a)),s.z));a+=2.39996;}
vec2 e=smoothstep(0.,.08,s.xy)*smoothstep(1.,.92,s.xy);return mix(1.,o/float(K),e.x*e.y);}
`;
const FS = LIT + `uniform sampler2D F;uniform float ph,phs;flat in float vK;in vec3 vN,vP,vC,vX;in vec4 vU;out vec4 o;
void main(){vec3 N=normalize(vN),V=normalize(eye-vP),al=pow(vC,vec3(2.2));
float nl=dot(N,ld),sh=nl>0.?shd(vP+N*.014,.0035,5):0.;nl=max(nl,0.);
vec3 g=pow(gc,vec3(2.2)),sky=mix(vec3(.62,.68,.72),g+.1,.35),bo=mix(g,vec3(.3),.35)*.55+.06,amb=mix(bo,sky,N.y*.5+.5);
float ao=vU.w*mix(.72,1.,vX.z);
vec3 c=al*(amb*ao*.92+vec3(1.,.965,.9)*nl*sh*.98);
float sp=pow(max(dot(N,normalize(ld+V)),0.),26.)*sh*.16+pow(1.-max(dot(N,V),0.),4.)*.10*ao;c+=sp;
c+=al*vX.x*2.2+vX.x*vX.x*.35*vec3(1.,.9,.7);
if(vU.z<=0.&&vX.y>.01){vec3 Q=reflect(-V,N);float b=fract(vP.x*.36+vP.y*.5-Q.x*.75-.1);b=smoothstep(.0,.42,b)*smoothstep(1.,.5,b);c*=mix(1.,.62+.95*b*b+.35*max(Q.y,0.),vX.y);c+=vX.y*vec3(1.,.90,.62)*pow(b,7.)*.24;}
float ca=1.;c=pow(c/(1.+max(max(c.r,max(c.g,c.b))-.92,0.)),vec3(1./2.2));
if(vU.z>0.){vec3 t=texture(F,vU.xy,-.4).rgb;if(vX.y>.5){float d=t.g-max(t.r,t.b);if(vK>.5&&ph>.5){ca=clamp((.055-d)/max(fwidth(d),.03)+.5,0.,1.);if(ca<.05)discard;}t=mix(t,vC,smoothstep(.03,.075,d));t.g=min(t.g,max(t.r,t.b)*1.03);}vec3 u=mix(vC,t,ph);
c=mix(c,u*mix(1.,.72+.5*nl*sh+.1*ao,phs*.8),vU.z);}
o=vec4(c,ca);}`;
const GV = `#version 300 es
layout(location=0)in vec3 c;uniform mat4 M;uniform float gr;out vec2 v;void main(){v=c.xz*gr;gl_Position=M*vec4(v.x,0,v.y,1);}`;
const GF = LIT + `in vec2 v;out vec4 o;uniform vec2 ab;void main(){float r=length(v),f=smoothstep(gr,gr*.55,r);if(f<=0.)discard;
float s=(1.-shd(vec3(v.x,.002,v.y),.016,10))*.40+ab.x*exp(-r*r/(ab.y*ab.y));s*=f;
if(alphaG>.5){o=vec4(0,.05*s,.03*s,s);return;}o=vec4(gc*(1.-s*vec3(1.,.86,.92)),1);}`;

/* ---------- the real Earth, only drawn for the globe ---------- */
const EV = `#version 300 es
precision highp float;layout(location=0)in vec3 c;layout(location=1)in vec3 n;uniform mat4 M;uniform float ball,by;out vec3 N,P;out vec2 U;void main(){N=c;U=n.xy;P=vec3(0,by,0)+c*ball;gl_Position=M*vec4(P,1);}`;
const EF = `#version 300 es
precision highp float;in vec3 N,P;in vec2 U;out vec4 o;uniform sampler2D X;uniform vec3 eye,ld,D0;uniform float E,by;uniform vec4 so[3],sd[3];
${WAVE}void main(){vec3 n=normalize(N),V=normalize(eye-P);vec3 t=texture(X,U).rgb;float nl=dot(n,ld),nv=max(dot(n,V),0.),z=wv(acos(clamp(dot(n,D0),-1.,1.))/3.14159,n);
float sea=smoothstep(.02,.12,t.b-t.r);vec3 c=mix(vec3(.56,.77,.84),t*1.06,z);
c*=mix(vec3(.40,.47,.56),vec3(1.10,1.07,1.),smoothstep(-.45,.75,nl));
c+=sea*z*vec3(1.,.95,.82)*(pow(max(dot(n,normalize(ld+V)),0.),40.)*.34+pow(max(dot(n,normalize(ld+V)),0.),7.)*.07);
float f=pow(1.-nv,2.6);c=mix(c,vec3(.80,.93,.98),f*.78*smoothstep(-.7,.5,nl)*max(z,.4));
c+=vec3(1.,.72,.25)*z*(1.-z)*1.3;o=vec4(c,1);}`;
/* flags, poles and the glow of the air: 12 instances of three quads (ground mark, pole, flag); instance 0 is the glow */
const NF = PINS.length;
const AV = `#version 300 es
precision highp float;uniform mat4 M;uniform vec3 eye,R,U;uniform float by,F,tm,live,E;uniform vec4 fa[${NF}],fb[${NF}];out vec2 v;flat out int k;flat out float id;out float a;
void main(){int q=gl_VertexID/6,j=gl_VertexID%6,i=gl_InstanceID-1;vec2 c=vec2(j==1||j==2||j==4?1:-1,j==2||j==4||j==5?1:-1);v=c;k=q;id=float(i);a=1.;vec3 C=vec3(0,by,0),V=normalize(eye-C),P;float bias=0.;
if(i<0){k=3;a=E;v*=1.42;P=C+(R*c.x+U*c.y)*1.42;if(q<2)P=C;gl_Position=M*vec4(P,1);return;}
vec4 A=fa[i],B=fb[i];float s=clamp(F*1.9-float(i)*.085,0.,1.),face=dot(A.xyz,V);s=1.-pow(1.-s,3.)*cos(s*7.);
float t=(fract(tm*.24+A.w)*1.5-1.)/.36;t=i==0?0.:t>0.?exp(-t*6.)*sin(t*22.)*.16*live:0.;
float vis=smoothstep(.2,.4,face);s*=vis;vec3 b=C+A.xyz*1.002,T=b+A.xyz*.05*s,f=T+(R*B.x+U*B.y)*s;
if(q==0){float p=i==0?fract(tm*.6)*live:0.;vec3 x=normalize(cross(vec3(0,1,0),A.xyz)),y=cross(A.xyz,x);float r=i==0?.075:.026;P=b+A.xyz*.006+(x*c.x+y*c.y)*r*s;a=i==0?2.+p:1.;bias=.02;}
else if(q==1){vec2 d=normalize(vec2(dot(f-b,R),dot(f-b,U))+1e-5);P=mix(b,f,c.y*.5+.5)+(R*-d.y+U*d.x)*c.x*.0075*s;bias=.1;}
else{P=f+(R*c.x*.5+U*c.y*.375)*B.z*s*(1.+t);bias=i==0?.32:.26;}
gl_Position=M*vec4(P,1);vec4 z=M*vec4(P+V*bias,1);gl_Position.z=z.z/z.w*gl_Position.w;}`;
const AF = `#version 300 es
precision highp float;in vec2 v;flat in int k;flat in float id;in float a;out vec4 o;uniform sampler2D X;uniform float tm,live;
float bx(vec2 p,vec2 b,float r){p=abs(p)-b+r;return length(max(p,0.))+min(max(p.x,p.y),0.)-r;}
void main(){if(k==3){float r=length(v);if(r<.98)discard;float g=exp(-(r-1.017)*8.5)*smoothstep(1.42,1.2,r);g*=.62+.38*smoothstep(-.9,.9,dot(v,vec2(-.5,.8)));o=vec4(.94,.985,1.,min(1.,g)*.72*a);return;}
if(k==0){float r=length(v),w=fwidth(r)*1.2;if(a>1.5){float p=a-2.;float d=smoothstep(.36+w,.36-w,r),g=smoothstep(.09+w,.09-w,abs(r-mix(.4,.88,p)))*(1.-p);o=vec4(mix(vec3(1),vec3(.95,.69,.2),max(d,step(.01,g))),max(d,g));}else o=vec4(1,1,1,smoothstep(1.,1.-w,r));if(o.a<.02)discard;return;}
if(k==1){o=vec4(1,1,1,smoothstep(1.,.5,abs(v.x)));return;}
vec2 p=v*vec2(.5,.375);float d=bx(p,vec2(.5,.375),.055),w=fwidth(d);float al=smoothstep(w*.6,-w*.6,d);if(al<.02)discard;
float y=live*sin(v.x*3.2-tm*3.4)*.022;vec2 u=(p*1.09)/vec2(1.,.75)+.5;u.y=1.-u.y+y*(v.x*.5+.5);float in_=smoothstep(-.028,-.028-w,d);
vec2 g=vec2(120.,90.)/vec2(512.,294.),z=(vec2(mod(id,4.),floor(id/4.))*vec2(128.,98.)+4.)/vec2(512.,294.);vec3 t=texture(X,z+clamp(u,0.,1.)*g,-.6).rgb;t*=1.+live*.09*cos(v.x*3.2-tm*3.4)*(v.x*.5+.5);
o=vec4(mix(vec3(1),t,in_),al);}`;

/* ---------- mesh: only the three sides that can face the eye, mirrored per block in the shader (31 triangles) ---------- */
function mesh() {
  const v = [], ix = [], at = {}, vert = (f, s, c) => { const k = f + '|' + c; if (!(k in at)) { at[k] = v.length / 6; const n = [0, 0, 0]; n[f] = c[f]; v.push(...c, ...n); } return at[k]; };
  for (let f = 0; f < 3; f++) { const a = (f + 1) % 3, b = (f + 2) % 3, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => { const c = [0, 0, 0]; c[f] = 1; c[a] = x; c[b] = y; return vert(f, 1, c); }); ix.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
  const flat = ix.length;
  for (let k = 0; k < 3; k++) { const a = (k + 1) % 3, b = (k + 2) % 3; for (const [x, y] of [[1, 1], [1, -1], [-1, 1]]) { const P = z => { const c = [0, 0, 0]; c[k] = z; c[a] = x; c[b] = y; return c; }, q = [vert(a, x, P(-1)), vert(a, x, P(1)), vert(b, y, P(1)), vert(b, y, P(-1))]; ix.push(q[0], q[1], q[2], q[0], q[2], q[3]); } }
  for (let i = 1; i < 8; i++) { const c = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]; ix.push(vert(0, 0, c), vert(1, 0, c), vert(2, 0, c)); }
  return { v: new Float32Array(v), ix: new Uint16Array(ix), flat };
}
function sphere(a = 72, b = 40) {
  const v = [], ix = []; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const t = j / b * PI, p = i / a * TAU, c = [sin(t) * sin(p), cos(t), sin(t) * cos(p)]; v.push(...c, i / a + .5, j / b, 0); if (i < a && j < b) { const k = j * (a + 1) + i; ix.push(k, k + a + 1, k + 1, k + 1, k + a + 1, k + a + 2); } }
  return { v: new Float32Array(v), ix: new Uint16Array(ix) };
}

/* ---------- shape baking (CPU, once per shape) ---------- */
function order(o) {              // k-d order: block i sits in the same relative corner of every shape, so flights become streams
  const go = (a, d) => { if (a.length < 12) return a; const k = [1, 0, 2, 1, 0][d % 5]; a.sort((x, y) => x.p[k] - y.p[k]); const m = a.length >> 1; return go(a.slice(0, m), d + 1).concat(go(a.slice(m), d + 1)); };
  return go(o, 0);
}
function bake(name, fn, seed) {
  const r = rng(seed); let o = fn(N, r).slice(0, N); const n0 = o.length || 1;
  for (let i = 0; o.length < N; i++) { const b = o[i * 7 % n0]; o.push({ ...b, s: [.001, .001, .001], k: 0, g: 0, hid: 1 }); }
  o = order(o);
  const d = new Float32Array(N * 16), R = .2, X = o.map(b => b.p[0]), Y = o.map(b => b.p[1]), Z = o.map(b => b.p[2]), V = o.map(b => b.hid ? 0 : min(1, b.s[0] * b.s[1] * b.s[2] / 2.5e-4));
  let rad = 0, foot = 0; const vw = VIEW[name] || { yaw: -.4, pitch: .2, sw: .1, sp: .3 };
  let top = 0; o.forEach(b => { if (!b.hid) { top = max(top, b.p[1] + b.s[1] / 2); } });
  const ty = name === 'face' ? FY : top / 2;
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  for (let i = 0; i < N; i++) { const b = o[i], a = [0, 0, 0];
    if (name !== 'face') for (let j = 0; j < N; j++) { const x = X[j] - X[i]; if (x > R || x < -R || j === i || !V[j]) continue; const y = Y[j] - Y[i]; if (y > R || y < -R) continue; const z = Z[j] - Z[i], l = sqrt(x * x + y * y + z * z); if (l > R || l < 1e-4) continue; const w = (1 - l / R) * V[j] / l * .3; a[0] += x * w; a[1] += y * w; a[2] += z * w; }
    const l = hypot(...a); if (b.k === 7 || b.k === 10) a.fill(0); else if (l > .75) { a[0] *= .75 / l; a[1] *= .75 / l; a[2] *= .75 / l; }
    const v = .97 + r() * .06, c = b.c.map(x => clamp(round(x * (b.k === 4 || b.k > 9 ? 1 : v)), 0, 255));
    d.set([...b.p, b.g || 0], i * 4); d.set([...b.s, c[0] * 65536 + c[1] * 256 + c[2]], (N + i) * 4); d.set(b.q || I, (2 * N + i) * 4); d.set([...a, (b.k || 0) + min(.99, b.f || 0)], (3 * N + i) * 4);
    rad = max(rad, hypot(b.p[0], b.p[1] - ty, b.p[2])); if (!b.hid && b.p[1] < .25) foot = max(foot, hypot(b.p[0], b.p[2]));
    if (b.hid) continue;
    for (const s of name === 'face' ? [0] : [-1, 0, 1]) { const Y = vw.yaw + s * vw.sw, cy = cos(Y), sy = sin(Y), cp = cos(vw.pitch), sp = sin(vw.pitch);
      for (let k = 0; k < 8; k++) { const [ex, ey, ez] = qrot(b.q || I, [(k & 1 ? .5 : -.5) * b.s[0], (k & 2 ? .5 : -.5) * b.s[1], (k & 4 ? .5 : -.5) * b.s[2]]), x = b.p[0] + ex, y = b.p[1] + ey - ty, z = b.p[2] + ez, zx = cy * x + sy * z, zz = -sy * x + cy * z, yy = cp * y - sp * zz, zv = sp * y + cp * zz, f = DIST / (DIST - zv); x0 = min(x0, zx * f); x1 = max(x1, zx * f); y0 = min(y0, yy * f); y1 = max(y1, yy * f); } }
  }
  if (vw.fit) { x1 = y1 = vw.fit / 2; x0 = y0 = -x1; top = vw.by * 2; }
  const p = 1 + (vw.pad === undefined ? .05 : vw.pad);
  return { d, v: { yaw: vw.yaw, pitch: vw.pitch, sw: vw.sw, sp: vw.sp, home: vw.home || 0, ball: vw.ball || 0, by: vw.by || 0, spin: vw.spin || 0, ty: vw.by || ty, rad, foot: foot || .6, W: (x1 - x0) * p, H: (y1 - y0) * p, ox: (x0 + x1) / 2, oy: (y0 + y1) / 2, float: name === 'net' || name === 'globe' ? .35 : name === 'sign' ? .6 : 1 } };
}

/* ---------- the world ---------- */
function World(cv, opt = {}) {
  // alpha stays at 1 (see colorMask): a truly opaque canvas gets a black strip in Chromium when an opaque fixed bar covers its top
  const gl = cv.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance', premultipliedAlpha: true });
  if (!gl) return null;
  let P, PS, PG, PE, PA, etex, atex, vae, vao, vas, vag, dtex, fbo, stex, ftex, m, sph, lost = false;
  const baked = {}, slot = {}; let nslot = 0;
  let img = null, photo = 0, ready;
  const w = { calm: false };
  let box = null, W = 1, H = 1, cssW = 0, cssH = 0, q = 1, sized = true, gc = [221, 232, 196], gct = null;
  let on = false, raf = 0, last = 0, tm = 0, frames = 0, slow = 0, held = false;
  let uy = 0, up = 0, vy = 0, vp = 0;
  const shocks = [0, 1, 2].map(() => ({ o: [0, 0, 0], d: [0, 0, 1], a: 9, R: .5 })); let ns = 0;
  let hov = null, hk = 0, cam = null;
  let numKey = 'num', numSeq = 0;
  const cur = { a: null, b: null, t: 0 }; let want = null, speed = 1.7;
  const stats = { draws: 0, tris: 0 };
  let spn = 0, sr = 1, E = 0, ek = 0, fk = 0, F = 0, asked = null, tries = 0, gen = 0;            // spin angle and rate, how much photo and how many flags show
  const fa = new Float32Array(PINS.flatMap((p, i) => [...geoDir(p[0], p[1]), i ? (i - 1) * .37 % 1 : 0])), fb = new Float32Array(PINS.flatMap(p => [p[2], p[3], p[4], 0])), D0 = fa.slice(0, 3);

  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const prog = (v, f) => { const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, v), b = sh(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
    p.done = () => { if (p.u) return; if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error('world: ' + (gl.getShaderInfoLog(a) || gl.getShaderInfoLog(b) || gl.getProgramInfoLog(p))); p.u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; p.u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } }; return p; };
  const geo = g => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, g.v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); if (g.ix) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.ix, gl.STATIC_DRAW); } return a; };
  const par = (t, a) => a.forEach(([k, v]) => gl.texParameteri(t, k, v));
  function init() {
    P = prog(VS, FS); PS = prog(VS, FSH); PG = prog(GV, GF); m = mesh(); sph = sphere();
    vao = geo(m); vas = geo(sph); vag = geo({ v: new Float32Array([-1, 0, -1, 0, 1, 0, 1, 0, -1, 0, 1, 0, -1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0]) });
    const T = gl.TEXTURE_2D, near = [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]];
    gl.activeTexture(gl.TEXTURE0); dtex = gl.createTexture(); gl.bindTexture(T, dtex); gl.texStorage2D(T, 1, gl.RGBA32F, N, SLOTS * 4); par(T, near);
    gl.activeTexture(gl.TEXTURE1); stex = gl.createTexture(); gl.bindTexture(T, stex); gl.texStorage2D(T, 1, gl.DEPTH_COMPONENT24, SM, SM); par(T, near); par(T, [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]);
    fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, T, stex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    gl.activeTexture(gl.TEXTURE2); ftex = gl.createTexture(); gl.bindTexture(T, ftex); gl.texImage2D(T, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); par(T, near);
    for (const k in slot) upload(k); if (img) skin();
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
  }
  /* the photo and the flags: asked for once, uploaded when both are here; a lost context fetches them again from the browser cache */
  const pic = async u => { try { const r = await fetch(u); if (!r.ok) throw 0; return await createImageBitmap(await r.blob()); } catch { const i = new Image(); i.src = u; await i.decode(); return i; } };
  function tex(unit, im) { const T = gl.TEXTURE_2D, t = gl.createTexture(), x = gl.getExtension('EXT_texture_filter_anisotropic'); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(T, t); gl.texImage2D(T, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(T); par(T, [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]); if (x) gl.texParameterf(T, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); im.close && im.close(); return t; }
  function preload() {
    if (asked || !opt.earth || lost || tries > 2) return asked || Promise.resolve(w); tries++; const g = gen;
    if (!PE) { PE = prog(EV, EF); PA = prog(AV, AF); vae = gl.createVertexArray(); }
    return asked = Promise.all([opt.earth, opt.flags].map(u => u ? pic(u).catch(() => null) : null)).then(([e, f]) => { if (g !== gen || lost) return w; if (e) etex = tex(3, e); if (f && !atex) atex = tex(4, f); if (!e) asked = null; wake(); return w; });
  }
  function upload(k) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, dtex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, slot[k] * 4, N, 4, gl.RGBA, gl.FLOAT, baked[k].d); }
  function skin() { const T = gl.TEXTURE_2D; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(T, ftex); gl.texImage2D(T, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(T); par(T, [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]); }
  function need(k, base = k) {
    if (baked[k]) return baked[k];
    const fn = World.shapes[base]; if (!fn) throw Error('world: no shape ' + base);
    let s = 0; for (const c of base) s = s * 31 + c.charCodeAt(0) | 0;
    baked[k] = bake(base, fn, s); if (!(k in slot)) slot[k] = nslot++ % SLOTS; if (!lost) upload(k); return baked[k];
  }
  const key = k => k === 'num' ? numKey : k;

  /* ----- what is showing: `cur` chases `want` so any jump becomes a flight ----- */
  function snap() { if (want) { cur.a = want.a; cur.b = want.b; cur.t = want.t; } }
  function chase(dt) {
    if (!want || !cur.a) return snap();
    let { a, b, t } = want; const step = (want.a === 'sign' && want.b === 'sign' ? min(speed, 1 / 2.6) : speed) * dt, X = cur.t <= 0 ? cur.a : cur.t >= 1 ? cur.b : null;
    if (cur.a === cur.b) { cur.t = 0; }
    if (cur.a === a && cur.b === b) { cur.t += clamp(t - cur.t, -max(step, .001), step); return; }
    if (cur.a === b && cur.b === a && a !== b) { cur.a = a; cur.b = b; cur.t = 1 - cur.t; return chase(dt); }
    const goal = t > .5 ? b : a, S = cur.a === cur.b ? cur.a : X;
    if (S) {
      if (S === a && a !== b) { cur.a = a; cur.b = b; cur.t = 0; } else if (S === b && a !== b) { cur.a = a; cur.b = b; cur.t = 1; }
      else if (S !== goal) { cur.a = S; cur.b = goal; cur.t = 0; } else { cur.a = cur.b = S; cur.t = 0; return; }
      cur.t = clamp(cur.t + (cur.b === goal || cur.b === b ? step : -step), 0, 1); if (cur.a === a && cur.b === b) cur.t = clamp(cur.t, min(cur.t, t), 1); return;
    }
    cur.t = clamp(cur.t + (cur.a === goal ? -step : cur.b === goal || cur.t > .4 ? step : -step) * (cur.a === goal || cur.b === goal ? 1 : 1.8), 0, 1);
  }

  /* ----- camera ----- */
  function camera(A, B, t, yawX, pitX, bx) {
    const e = ease(t), a = A.v, b = B.v, L = k => mix(a[k], b[k], e), live = w.calm ? 0 : 1;
    const S = exp(mix(Math.log(min(bx.w / a.W, bx.h / a.H)), Math.log(min(bx.w / b.W, bx.h / b.H)), e)), f = S * DIST;
    const yaw = mix(a.yaw + (a.spin && spn) + live * a.sw * sin(tm * a.sp) , b.yaw + (b.spin && spn) + live * b.sw * sin(tm * b.sp), e) + yawX, pit = clamp(L('pitch') + pitX, -.02, 1.25);
    const cx = bx.x + bx.w / 2 - L('ox') * S, cy = bx.y + bx.h / 2 + L('oy') * S, ty = L('ty'), c = cos(yaw), s = sin(yaw), p = cos(pit), z = sin(pit);
    const R = [[c, 0, s], [z * s, p, -z * c], [-p * s, z, p * c]];             // rows: right, up, toward the eye
    const eye = R[2].map((v, i) => v * DIST + (i === 1 ? ty : 0)), n = 1.6, far = 14;
    const kx = 2 * f / cssW, ky = 2 * f / cssH, sx = 2 * cx / cssW - 1, sy = 1 - 2 * cy / cssH, M = new Float32Array(16);
    const off = R.map(r => -r[1] * ty); off[2] -= DIST;
    for (let j = 0; j < 4; j++) { const x = j < 3 ? R[0][j] : off[0], y = j < 3 ? R[1][j] : off[1], v = j < 3 ? R[2][j] : off[2];
      M[j * 4] = kx * x - sx * v; M[j * 4 + 1] = ky * y - sy * v; M[j * 4 + 2] = -(far + n) / (far - n) * v - (j === 3 ? 2 * far * n / (far - n) : 0); M[j * 4 + 3] = -v; }
    const lv = norm([-.5, .92, .62]), ld = [c * lv[0] - s * lv[2], lv[1], s * lv[0] + c * lv[2]];
    const rad = max(1.15, L('rad')) * 1.18, lx = norm(cross([0, 1, 0], ld)), ly = cross(ld, lx), LM = new Float32Array(16);
    [lx, ly, ld].forEach((v, r) => { const k = r === 2 ? -1 / 4.5 : 1 / rad; for (let j = 0; j < 3; j++) LM[j * 4 + r] = v[j] * k; LM[12 + r] = -v[1] * ty * .8 * k; }); LM[15] = 1;
    return { M, LM, ld, eye, R, f, cx, cy, S, gw: (a.spin ? 1 - t : 0) + (b.spin ? t : 0), ball: a.ball && b.ball ? L('ball') : a.ball * (1 - ease(clamp((t - .3) / .5, 0, 1))) + b.ball * ease(clamp((t - .15) / .5, 0, 1)), by: a.by && b.by ? L('by') : a.by || b.by, foot: L('foot'), fl: L('float'), turn: clamp(abs(yaw - L('yaw')) * 1.5 + abs(pitX) * 1.5 - .12, 0, 1), rad, home: L('home') };
  }
  const ray = (x, y) => { const v = norm([(x - cam.cx) / cam.f, -(y - cam.cy) / cam.f, -1]); return cam.R[0].map((_, i) => cam.R[0][i] * v[0] + cam.R[1][i] * v[1] + cam.R[2][i] * v[2]); };

  /* ----- draw one frame ----- */
  function draw(A, B, t, bx, yaw, pit, clearG) {
    [P, PS, PG].forEach(p => p.done()); const sa = slot[A], sb = slot[B], live = w.calm ? 0 : 1; A = need(A); B = need(B);
    cam = camera(A, B, t, yaw, pit, bx); const shs = shocks.flatMap(s => [...s.o, s.a > 1.4 ? -1 : s.a]), shd = shocks.flatMap(s => [...s.d, s.R]);
    const g3 = clamp((cam.gw - .74) / .26, 0, 1); E = etex ? min(ek, ease(g3)) : 0; F = atex ? min(fk, g3) : 0; if (cam.ball) cam.ball *= mix(1, 1 / .975, E); stats.draws = stats.tris = 0;
    const set = (p, sm) => { const u = p.u; gl.useProgram(p); gl.uniform1i(u.D, 0); gl.uniform1i(u.A, sa); gl.uniform1i(u.B, sb); gl.uniform1f(u.T, t); gl.uniform1f(u.tm, tm); gl.uniform1f(u.live, live); gl.uniform1f(u.ball, 0); gl.uniform1f(u.dist, DIST); gl.uniform1f(u.sm, sm); gl.uniform2f(u.fs, FW, FH); gl.uniform1f(u.by, cam.by); gl.uniform1f(u.phs, cam.turn);
      gl.uniformMatrix4fv(u.M, false, sm ? cam.LM : cam.M); gl.uniform3fv(u.eye, cam.eye); gl.uniform3fv(u.ld, cam.ld);
      gl.uniform4fv(u.so, shs); gl.uniform4fv(u.sd, shd); gl.uniform1f(u.E, E); gl.uniform4f(u.ho, ...cam.eye, hov ? hk : hk * .999); gl.uniform3fv(u.hd, hov && hov.d || [0, 0, 1]); };
    const lit = p => { const u = p.u; gl.uniform1i(u.Z, 1); gl.uniformMatrix4fv(u.LM, false, cam.LM); gl.uniform3f(u.gc, gc[0] / 255, gc[1] / 255, gc[2] / 255); gl.uniform1f(u.alphaG, clearG ? 1 : 0); };
    const go = (p, n) => { gl.bindVertexArray(vao); gl.drawElementsInstanced(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0, N); stats.draws++; stats.tris += n / 3 * N;
      if (cam.ball > .02) { if (p === P && etex) { PE.done(); p = PE; const u = p.u; gl.useProgram(p); gl.uniformMatrix4fv(u.M, false, cam.M); gl.uniform1i(u.X, 3); gl.uniform3fv(u.eye, cam.eye); gl.uniform3fv(u.ld, cam.ld); gl.uniform3fv(u.D0, D0); gl.uniform1f(u.E, E); gl.uniform1f(u.by, cam.by); gl.uniform4fv(u.so, shs); gl.uniform4fv(u.sd, shd); }
        gl.uniform1f(p.u.ball, cam.ball); gl.bindVertexArray(vas); gl.drawElements(gl.TRIANGLES, sph.ix.length, gl.UNSIGNED_SHORT, 0); stats.draws++; stats.tris += sph.ix.length / 3; gl.uniform1f(p.u.ball, 0); } };
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); set(PS, 1); go(PS, m.flat); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); if (clearG) gl.clearColor(0, 0, 0, 0); else gl.clearColor(gc[0] / 255, gc[1] / 255, gc[2] / 255, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.colorMask(true, true, true, !!clearG); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); set(P, 0); lit(P); gl.uniform1i(P.u.F, 2); gl.uniform1f(P.u.ph, photo); go(P, m.ix.length); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.useProgram(PG); lit(PG); gl.uniformMatrix4fv(PG.u.M, false, cam.M); gl.uniform1f(PG.u.gr, cam.rad * 1.75); gl.uniform2f(PG.u.ab, .16 * cam.fl, cam.foot * 1.05); gl.bindVertexArray(vag); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); stats.draws++; stats.tris += 2;
    if (F > 0) { PA.done(); const u = PA.u; gl.useProgram(PA); gl.bindVertexArray(vae); gl.uniform1i(u.X, 4); gl.uniformMatrix4fv(u.M, false, cam.M); gl.uniform3fv(u.eye, cam.eye); gl.uniform3fv(u.R, cam.R[0]); gl.uniform3fv(u.U, cam.R[1]); gl.uniform1f(u.by, cam.by); gl.uniform1f(u.F, F); gl.uniform1f(u.E, E); gl.uniform1f(u.tm, tm); gl.uniform1f(u.live, live); gl.uniform4fv(u.fa, fa); gl.uniform4fv(u.fb, fb);
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, NF + 1); gl.disable(gl.BLEND); stats.draws++; stats.tris += 6 * NF; }
    gl.colorMask(true, true, true, true);
  }
  function size() { const r = min(2, root.devicePixelRatio || 1) * q; cssW = cv.clientWidth || cv.width; cssH = cv.clientHeight || cv.height; W = max(1, round(cssW * r)); H = max(1, round(cssH * r)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } sized = false; }
  const home = () => ({ x: cssW * .08, y: cssH * .08, w: cssW * .84, h: cssH * .84 });

  function tick(dt) {
    tm += w.calm ? 0 : dt; chase(dt); if (img && photo < 1) photo = min(1, photo + dt * 3);
    for (const s of shocks) s.a += dt;
    const g = x => x && need(x, base(x)).v.spin || 0, ga = g(cur.a), gb = g(cur.b), gw = (ga ? 1 - cur.t : 0) + (gb ? cur.t : 0), rate = ga || gb;
    sr += ((held ? 0 : 1) - sr) * min(1, dt * (held ? 12 : 1.6)); if (!gw) spn = ek = fk = 0; else { if (!w.calm) spn += rate * gw * gw * sr * dt; if (gw === 1) spn = ((spn + PI) % TAU + TAU) % TAU - PI; }
    const g3 = clamp((gw - .74) / .26, 0, 1); ek = etex ? min(ease(g3), w.calm ? 1 : ek + dt / 1.1) : 0; fk = atex && (!etex || w.calm || ek > .25) ? min(g3, w.calm ? 1 : fk + dt / 1.3) : 0;
    const flying = cur.a !== cur.b && cur.t > .02 && cur.t < .98, hm = flying ? 1 : (cur.t > .5 ? need(cur.b) : need(cur.a)).v.home;
    const h = min(dt, .05); if (!held) { if (hm) { uy = ((uy + PI) % TAU + TAU) % TAU - PI; const to = hov && cam && cur.b === 'sign' ? clamp((hov.x - cam.cx) / cssW, -.5, .5) * .7 : 0; vy += ((to - uy) * 26 - vy * 8.5) * h; } else vy *= exp(-dt * 2.2); vp += (-up * 9 - vp * 6) * h; uy += vy * h; up += vp * h; }
    hk += ((hov ? 1 : 0) - hk) * min(1, dt * 9); if (!hov && hk < .01) hk = 0;
  }
  function render() { if (lost) return; if (sized) size(); if (!cur.a) { want = want || { a: 'face', b: 'face', t: 0 }; snap(); } need(cur.a, base(cur.a)); need(cur.b, base(cur.b)); if (hov && cam) hov.d = ray(hov.x, hov.y); draw(cur.a, cur.b, cur.t, box || home(), uy, up); }
  const base = k => k.startsWith('num') ? 'num' : k;
  function quiet() { return w.calm && !held && !hk && !hov && abs(uy * (vy ? 1 : 0)) + abs(vy) + abs(vp) + abs(up) < .003 && shocks.every(s => s.a > 1.4) && (!img || photo === 1) && want && cur.a === want.a && cur.b === want.b && abs(cur.t - want.t) < 1e-4; }
  function loop(now) {
    raf = 0; if (!on || lost) return; const ms = now - last; last = now; const dt = min(.08, max(.001, ms / 1000)); tick(dt); render();
    if (ms > 4 && ms < 200) { frames++; slow += ms > 23 ? 1 : 0; if (frames >= 50) { if (slow > 26 && min(2, root.devicePixelRatio || 1) * q > .95) { q *= .85; sized = true; } frames = slow = 0; } }
    if (!quiet()) raf = requestAnimationFrame(loop);
  }
  function wake() { if (on && !raf && !lost) { last = performance.now() - 16; raf = requestAnimationFrame(loop); } }
  function warm() { const l = Object.keys(World.shapes).filter(k => !baked[key(k)]); if (!l.length || lost) return; const f = () => { if (!lost) need(key(l[0]), l[0]); warm(); }; root.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 60); }

  const near = (a, b) => { if (!asked && [a, b].some(k => k === 'globe' || k === 'net' || k === 'tree')) preload(); };          // the globe is one shape away: fetch the photo now
  Object.assign(w, {
    preload,
    write(from = 'heap') { if (!on || lost) return; cur.a = key(from); cur.b = 'sign'; cur.t = 0; want = { a: 'sign', b: 'sign', t: 0 }; wake(); },
    layout(b) { box = b; wake(); },
    pose(a, b, t) { near(a, b); t = clamp(+t || 0, 0, 1); a = key(a); b = key(b); if (a === b) t = 0; want = { a, b, t }; speed = 2.6; if (!cur.a || !on || (w.calm && a === 'sign' && b === a)) snap(); wake(); },
    morph(name) { near(name, name); const k = key(name); if (!cur.a) { want = { a: k, b: k, t: 0 }; snap(); } else { want = { a: k, b: k, t: 0 }; speed = 1 / 1.2; if (!on) snap(); } wake(); },
    ground(c) { gc = c; wake(); },
    number(s) {
      s = String(s); if (s === numText && baked[numKey]) return; numText = s; const old = numKey; let k; do k = 'num' + (numSeq = (numSeq + 1) % 3 || 3); while (k === cur.a || k === cur.b);
      delete baked[k]; numKey = k; if (lost) return; need(k, 'num');
      if (want) { const f = x => x.startsWith('num') ? k : x; want = { a: f(want.a), b: f(want.b), t: want.t }; if (cur.a === old || cur.b === old) speed = 1 / .9; if (!on) snap(); } wake();
    },
    drag(dx, dy) { held = true; uy += dx * .0075; up = clamp(up + dy * .005, -.5, .8); if (cam && cam.home > .5) { uy = clamp(uy, -.95, .95); up = clamp(up, -.02, .3); } vy = mix(vy, dx * .0075 * 60, .4); vp = 0; wake(); },
    turn(yaw, pitch = 0) { uy = yaw; up = pitch; vy = vp = 0; wake(); },
    release() { held = false; vy = clamp(vy, -7, 7); wake(); },
    tap(x, y) { if (!cam) return; const s = shocks[ns = (ns + 1) % 3]; s.o = cam.eye.slice(); s.d = ray(x, y); s.a = 0; s.R = .42; wake(); },
    point(x, y) { hov = x == null ? null : { x, y, d: cam ? ray(x, y) : [0, 0, 1] }; wake(); },
    run(v) { on = !!v; if (on) { frames = slow = 0; wake(); } else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
    draw(dt = 0) { tick(dt); render(); },
    still(name, o = {}) {
      const keep = [W, H, cssW, cssH, gc, tm, shocks.map(s => s.a), hk], k = key(name); need(k, name === 'num' ? 'num' : name); W = cssW = o.w || 1080; H = cssH = o.h || 1080; cv.width = W; cv.height = H; if (o.ground) gc = o.ground; shocks.forEach(s => s.a = 9); hk = 0; tm = o.time || 0; const c0 = w.calm; if (img) photo = 1; const hold = [spn, ek, fk]; spn = 0; ek = fk = 1;
      const f = (o.scale || .8), bw = W * f, bh = H * f, cx = o.x === undefined ? W / 2 : o.x, cy = o.y === undefined ? H / 2 : o.y, v = baked[k].v;
      let a = k, b = k, t = 0; if (o.to) { b = key(o.to); need(b, o.to); t = o.t; }
      draw(a, b, t, { x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh }, o.yaw === undefined ? 0 : o.yaw - v.yaw, o.pitch === undefined ? 0 : o.pitch - v.pitch, o.ground === null && opt.alpha);
      const out = root.document.createElement('canvas'); out.width = W; out.height = H; out.getContext('2d').drawImage(cv, 0, 0);
      [W, H, cssW, cssH, gc, tm] = keep; shocks.forEach((s, i) => s.a = keep[6][i]); hk = keep[7]; w.calm = c0; [spn, ek, fk] = hold; sized = true; if (cur.a) render(); return out;
    },
    stats
  });
  Object.defineProperty(w, 'state', { get: () => ({ ...cur, q, uy, up, raf: !!raf }) });
  let calm = false; Object.defineProperty(w, 'calm', { get: () => calm, set(v) { calm = !!v; wake(); } });

  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; gen++; etex = atex = PE = null; ek = fk = 0; if (raf) { cancelAnimationFrame(raf); raf = 0; } opt.onlost && opt.onlost(); });
  cv.addEventListener('webglcontextrestored', () => { lost = false; init(); if (asked) { asked = null; tries = 0; preload(); } sized = true; opt.onback && opt.onback(); wake(); });
  const resized = () => { sized = true; wake(); }; root.addEventListener('resize', resized); root.ResizeObserver && new ResizeObserver(resized).observe(cv);
  init();
  w.ready = new Promise(ok => { if (!opt.face) return ok(w); const i = new Image(); i.onload = () => { img = i; if (!lost) skin(); wake(); ok(w); }; i.onerror = () => ok(w); i.src = opt.face; });
  setTimeout(warm, 600);
  return w;
}
World.shapes = S; World.view = VIEW; World.N = N;
World.kit = { axis, qmul, face2, rndq, lerp3, hex };
root.World = World;
})(typeof window !== 'undefined' ? window : globalThis);
