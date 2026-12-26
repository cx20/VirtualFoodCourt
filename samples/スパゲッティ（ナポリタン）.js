// =====================================================================
//  Photoreal Napolitan  /  写実的な「ナポリタン」
//  Babylon.js Playground 用（そのまま貼り付けて実行できます）
//  build: napolitan-2026-12-26-b   （napolitan-2026-10-04-a を全面的に作り直した版）
//
//  前の版との違い:
//    ・麺は 1 人前ぶん（乾麺 100g ≒ 130 本）をすべて実物の長さで持ち、トングで落とす
//      ところから物理で盛る。内側を塞ぐ「芯」は無い。覗けば奥の麺が見える
//    ・麺どうしが触れる溝に、ソースの膜が橋を架ける（距離の場へ管を縮めて貼る）
//    ・麺の隙間に色の付いた光が回る（3mm の升目で 3 回跳ね返す光の輸送を頂点へ焼く）
//    ・ケチャップは谷に残ったぶんだけ、麺の芯線から起こした立体で作る
//    ・環境は窓のある部屋。窓の桟まで皿と麺の照りに映る
//
//  構成:
//    0. CONFIG      … ソース / 皿 / テーブル / 具 のプリセットと寸法
//    1. Rng / Noise / Vector / Mesh の道具 / TexLab
//    2. Plate       … 深めの皿（回転体・縁の線・ソースの跡）
//    3. Rods        … 麺の物理（長さ・曲げ・接触・摩擦・粘り）★
//    4. Tongs       … トングで盛る（下ろす・ねじる・放す）
//    5. Light       … 窓のある環境 / 光の回り込み Glow / 材質プラグイン Glaze ★
//    6. Noodles     … 麺の表面（溝を埋める膜・色むら・切り口）★
//    7. Blob / Roof / Sauce … ソースの立体 / 盛りの上面 / 振りかける物
//    8. Props       … テーブル（布・板）/ フォーク
//    9. Scene       … カメラ / 影 / 仕上げ / 材質
//   10. Toppings / Twirl … ウィンナー・ピーマン・玉ねぎ・マッシュルーム / フォークに巻く ★
//   11. Build / 湯気   12. GUI
//
//  実物の要点（ここを外すと「オレンジ色の毛糸玉」になる）:
//    ・盛りの形は「どう盛ったか」で決まる。1 本ずつ経路を描いても、手で置いた形にしかならない。
//      ひとつかみを下ろし、ねじって放し、残りを上から重ねると、渦と輪が勝手にできる
//    ・ナポリタンのソースは「かかって」いない。麺の稜線は出たまま、溝だけに赤が残る
//    ・茹でた麺は半透明。隙間の暗がりは黒ではなく、麺の色を拾った濃い橙になる
//    ・具は麺の上に乗るのではなく、混ざって半分埋まる。あとから落ちた麺がまたぐ
//    ・照りは面の細かい凹凸で途切れる。鏡のように平らな照りは、具も麺も樹脂に見せる
// =====================================================================

var createScene = async function () {
    const BUILD = "napolitan-2026-12-26-b";
    // =================================================================
    // 0. CONFIG（単位は cm）
    // =================================================================
    // ---- ソース。色はすべて sRGB の地の色 ----
    // 【対策】ナポリタンの橙は 1 色ではない。ケチャップが薄く回った所は麺の黄が透け、
    //         溜まった所は赤い。3 色の間を行き来させ、麺 1 本ごとではなく場所で変える
    const SAUCE = {
        kissa: { label: "喫茶店（濃いめ）", pale: [.975, .800, .400], base: [.965, .610, .165], thick: [.880, .360, .060], char: [.40, .14, .045], cover: .44, vary: 1.15, clump: .100, char_: 0, gloss: 1.0 },
        home: { label: "家庭（あっさり）", pale: [.980, .850, .500], base: [.970, .710, .270], thick: [.905, .460, .110], char: [.44, .18, .06], cover: .38, vary: 1.05, clump: .080, char_: 0, gloss: .85 },
        teppan: { label: "鉄板焼き（焼き目）", pale: [.955, .740, .330], base: [.930, .530, .125], thick: [.800, .290, .050], char: [.34, .11, .040], cover: .50, vary: 1.25, clump: .095, char_: .8, gloss: 1.0 }
    };
    const PLATES = {
        orange: { label: "縁に橙の線", albedo: [.905, .895, .875], rough: .14, line: { col: [.880, .480, .150], r0: 12.10, r1: 0 } },
        white: { label: "白磁", albedo: [.905, .900, .885], rough: .13 },
        cobalt: { label: "呉須のリム", albedo: [.890, .890, .885], rough: .12, band: { col: [.185, .270, .500], dark: [.105, .160, .345], r0: 9.9, r1: 12.4, blur: .22 } },
        gray: { label: "灰釉", albedo: [.700, .680, .660], rough: .24, coat: .55, coatRough: .12 }
    };
    const TABLES = {
        pastel: {
            label: "パステルストライプ", tile: 24, turn: .32, wrinkle: 1, rib: 0, stripes: [[1.6, [.85, .85, .82]], [2.2, [.62, .75, .50]], [.6, [.85, .85, .82]], [1.4, [.92, .85, .55]], [2.0, [.85, .85, .82]], [.5, [.80, .42, .45]],
                [1.2, [.85, .85, .82]], [2.0, [.66, .60, .77]], [1.0, [.85, .85, .82]], [1.8, [.62, .75, .50]], [.8, [.92, .85, .55]], [1.6, [.85, .85, .82]], [.5, [.66, .60, .77]], [2.4, [.85, .85, .82]], [1.2, [.86, .60, .60]], [2.8, [.85, .85, .82]]]
        },
        redline: { label: "赤い細線", tile: 24, turn: .32, wrinkle: 1, rib: 0, stripes: [[1.05, [.87, .865, .85]], [.12, [.76, .20, .20]], [.18, [.87, .865, .85]], [.12, [.76, .20, .20]]] },
        blue: { label: "水色のリブ", tile: 24, turn: .30, wrinkle: 1, rib: .9, stripes: [[.30, [.560, .770, .835]], [.10, [.500, .710, .785]]] },
        linen: { label: "灰色のリネン", tile: 24, turn: .20, wrinkle: 1, rib: 0, stripes: [[3, [.36, .36, .35]]] },
        wood: { label: "喫茶店の木の卓", tile: 40, turn: 1.42, wood: true, wrinkle: 0, dark: [.235, .115, .062], light: [.500, .285, .165], rough: .34 }
    };
    // wiener: 枚数, cut: diag = 斜め薄切り / round = 輪切り。pepper: 細切り, ring: 輪切りのピーマン
    const TOPPINGS = {
        kissa: { label: "斜め切り（喫茶店）", wiener: 9, cut: "diag", pepper: 6, ring: 4, onion: 11, mush: 0 },
        ring: { label: "輪切り＋マッシュルーム", wiener: 9, cut: "round", pepper: 2, ring: 4, onion: 7, mush: 5 },
        light: { label: "具少なめ", wiener: 4, cut: "diag", pepper: 4, ring: 0, onion: 6, mush: 0 },
        none: { label: "麺だけ", wiener: 0, cut: "diag", pepper: 0, ring: 0, onion: 0, mush: 0 }
    };
    const PLATE = { R: 12.6, sx: 1, sz: 1, wellR: 7.4, wallR: 10.0, wellY: .60, rimY: 2.35 };
    const G = {
        noodleD: 3.1,       // ゆで上がりの太さ [mm]。ナポリタンは 2.2mm の太麺をやわらかめに
        portion: 100,       // 乾麺の量 [g]。本数は「太さ 2.2mm・長さ 25cm」から決まる
        heap: 1,            // 盛りの高さ（1 = 標準。大きいほど細く高く）
        fork: true, cheese: false, parsley: false
    };
    const VIEW = { alpha: -1.60, beta: 1.02, radius: 53, at: [.4, 3.1, -.3], fov: .40, dof: true, fStop: 2.8, bokeh: .060, near: 3.5, exposure: 1.10, contrast: 1.15 };
    const TAU = Math.PI * 2;
    const V3 = BABYLON.Vector3;
    // 盛り付けの計算に数秒かかる。黒い画面のまま待たせず、案内を描いてから始める
    engine.loadingUIText = "麺を盛り付けています…"; engine.displayLoadingUI(); await new Promise((r) => setTimeout(r, 60));
    // =================================================================
    // 1. 乱数 / ノイズ / ベクトル / メッシュ / テクスチャの道具
    // =================================================================
    class Rng {
        constructor(seed) { this.s = seed >>> 0; }
        next() {
            this.s = (this.s + 0x6D2B79F5) | 0;
            let t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        }
        range(a, b) { return a + (b - a) * this.next(); }
        gauss(m, sd) { return m + sd * Math.sqrt(-2 * Math.log(Math.max(1e-9, this.next()))) * Math.cos(TAU * this.next()); }
        int(n) { return Math.floor(this.next() * n) % n; }
        pick(a) { return a[this.int(a.length)]; }
    }
    function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
    function mix(a, b, t) { return a + (b - a) * t; }
    function mix3(a, b, t) { return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
    // e0 > e1 なら逆向き（1 → 0）
    function smooth(e0, e1, x) { let t = (x - e0) / (e1 - e0); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
    // sRGB ⇔ リニア。頂点カラーと材質の色はリニアで解釈される
    function s2l(c) { return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }
    const L2S = new Float32Array(4097); for (let i = 0; i <= 4096; i++) { const v = i / 4096; L2S[i] = v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055; }
    function l2s(v) { return L2S[v <= 0 ? 0 : v >= 1 ? 4096 : (v * 4096 + .5) | 0]; }
    function lin3(c) { return [s2l(c[0]), s2l(c[1]), s2l(c[2])]; }
    function col3(c) { return new BABYLON.Color3(s2l(c[0]), s2l(c[1]), s2l(c[2])); }

    // 値ノイズ。p* は周期つき（テクスチャの継ぎ目を出さない）
    function h2(x, y, s) {
        let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
        h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967295;
    }
    function h3(x, y, z, s) { return h2(x, Math.imul(y | 0, 57) ^ Math.imul(z | 0, 21269), s); }
    function n1(x, s) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), a = h2(i, 7, s); return a + (h2(i + 1, 7, s) - a) * u; }
    function n2(x, y, s) {
        const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
        const a = h2(i, j, s), b = h2(i + 1, j, s), c = h2(i, j + 1, s), d = h2(i + 1, j + 1, s);
        return a + (b - a) * u + (c + (d - c) * u - a - (b - a) * u) * v;
    }
    function n2p(x, y, px, py, s) {
        const w = (a, p) => ((a % p) + p) % p, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
        const i0 = w(i, px), i1 = w(i + 1, px), j0 = w(j, py), j1 = w(j + 1, py), a = h2(i0, j0, s), b = h2(i1, j0, s), c = h2(i0, j1, s), d = h2(i1, j1, s);
        return a + (b - a) * u + (c + (d - c) * u - a - (b - a) * u) * v;
    }
    function n3(x, y, z, s) {
        const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, e = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = e * e * (3 - 2 * e);
        const q = (a, b, c) => h3(i + a, j + b, k + c, s);
        const l = (a, b, t) => a + (b - a) * t;
        return l(l(l(q(0, 0, 0), q(1, 0, 0), u), l(q(0, 1, 0), q(1, 1, 0), u), v), l(l(q(0, 0, 1), q(1, 0, 1), u), l(q(0, 1, 1), q(1, 1, 1), u), v), w);
    }
    // 粒・泡・点。【対策】値ノイズをしきい値で切ると、升目に沿った角ばった斑点になる。
    // 点を撒いて距離を取れば丸い粒になる。戻り値 = 1（中心）→ 0（縁）
    function dots(x, y, px, py, s, r0, r1) {
        const i = Math.floor(x), j = Math.floor(y), w = (a, p) => ((a % p) + p) % p; let m = 0;
        for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
            const I = w(i + a, px), J = w(j + b, py), k = h2(I, J, s), dx = i + a + .15 + .7 * h2(I, J, s + 1) - x, dy = j + b + .15 + .7 * h2(I, J, s + 2) - y, r = r0 + (r1 - r0) * k * k;
            if (r > 0) { const d = 1 - Math.sqrt(dx * dx + dy * dy) / r; if (d > m) m = d; }
        }
        return m;
    }
    // にじみ・しみ。座標をゆがめて升目の向きを消したノイズ
    function blot(x, y, s, o) { const a = fbm2(x * .7 + 31, y * .7, s + 5, 2), b = fbm2(x * .7, y * .7 + 17, s + 9, 2); return fbm2(x * .8 + y * .6 + 3.2 * a, y * .8 - x * .6 + 3.2 * b, s, o); }
    function fbm(fn, oct) { let s = 0, a = .5, n = 0, f = 1; for (let o = 0; o < oct; o++) { s += a * fn(f, o * 131); n += a; f *= 2; a *= .5; } return s / n; }
    const fbm2 = (x, y, s, o) => fbm((f, k) => n2(x * f, y * f, s + k), o);
    const fbm2p = (x, y, px, py, s, o) => fbm((f, k) => n2p(x * f, y * f, px * f, py * f, s + k), o);
    const fbm3 = (x, y, z, s, o) => fbm((f, k) => n3(x * f, y * f, z * f, s + k), o);

    function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
    function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function vmul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
    function vdot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function vcross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function vlen(a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); }
    function vnorm(a) { const l = vlen(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
    // up を Y とし、hint の向きを X に寄せた正規直交基底
    function basis(up, hint) {
        const Y = vnorm(up); let X = vsub(hint, vmul(Y, vdot(hint, Y)));
        if (vlen(X) < 1e-4) X = Math.abs(Y[0]) < .9 ? vsub([1, 0, 0], vmul(Y, Y[0])) : vsub([0, 0, 1], vmul(Y, Y[2]));
        X = vnorm(X); return { X, Y, Z: vcross(X, Y) };
    }
    // 単調 3 次エルミート（断面の曲線。山や谷で行き過ぎない）
    function monoSpline(xs, ys) {
        const n = xs.length, d = [], m = [];
        for (let i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
        m[0] = d[0]; m[n - 1] = d[n - 2];
        for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) * .5;
        for (let i = 0; i < n - 1; i++) {
            if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
            const a = m[i] / d[i], b = m[i + 1] / d[i], q = a * a + b * b;
            if (q > 9) { const t = 3 / Math.sqrt(q); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
        }
        return (x) => {
            if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
            let k = 0; while (xs[k + 1] < x) k++;
            const h = xs[k + 1] - xs[k], t = (x - xs[k]) / h, t2 = t * t, t3 = t2 * t;
            return ys[k] * (2 * t3 - 3 * t2 + 1) + m[k] * h * (t3 - 2 * t2 + t) + ys[k + 1] * (-2 * t3 + 3 * t2) + m[k + 1] * h * (t3 - t2);
        };
    }

    // 【対策】同名メッシュは id も重複し、Inspector が常に最初の 1 枚を指す
    let uid = 0;
    function named(m, base) { m.name = base; m.id = base + "#" + (++uid); return m; }
    // 三角形ごとの巻き順を、持っている法線に合わせる。
    // 【対策】VertexData.ComputeNormals は (v0-v1)×(v2-v1) で右手系と符号が逆。
    //         部品ごとに決め打ちすると必ずどこかが裏返る
    function orient(P, I, N) {
        for (let t = 0; t < I.length; t += 3) {
            const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
            const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
            const s = (uy * vz - uz * vy) * (N[a] + N[b] + N[c]) + (uz * vx - ux * vz) * (N[a + 1] + N[b + 1] + N[c + 1]) + (ux * vy - uy * vx) * (N[a + 2] + N[b + 2] + N[c + 2]);
            if (s > 0) { const k = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = k; }
        }
    }
    // 掃引した管のように巻き順がそろっている物は、多数決で 1 回だけ決める
    function orientOnce(P, I, N) {
        let s = 0;
        for (let t = 0; t < I.length; t += 3 * 97) {
            const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
            const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
            s += Math.sign((uy * vz - uz * vy) * N[a] + (uz * vx - ux * vz) * N[a + 1] + (ux * vy - uy * vx) * N[a + 2]);
        }
        if (s > 0) for (let t = 0; t < I.length; t += 3) { const k = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = k; }
    }
    // gi = 光の回り込み（Glaze が読む頂点属性）
    function makeMesh(name, P, I, N, U, C, scene, gi) {
        const m = named(new BABYLON.Mesh(name, scene), name), d = new BABYLON.VertexData();
        d.positions = P; d.indices = I; d.normals = N; if (U) d.uvs = U; if (C) d.colors = C;
        d.applyToMesh(m, false);
        // 【対策】頂点カラーを 4 成分で渡すと透過の列へ回され、深度が書かれない
        m.hasVertexAlpha = false;
        if (gi) m.setVerticesData("gi", gi, false, 4);
        m.receiveShadows = true; m.tris = I.length / 3;
        return m;
    }
    // 頂点を書き溜めて 1 枚のメッシュにする
    class Geo {
        constructor() { this.P = []; this.N = []; this.U = []; this.C = []; this.I = []; }
        get nv() { return this.P.length / 3; }
        v(p, n, u, w, c) { const l = vlen(n) || 1; this.P.push(p[0], p[1], p[2]); this.N.push(n[0] / l, n[1] / l, n[2] / l); this.U.push(u, w); this.C.push(c[0], c[1], c[2], 1); return this.nv - 1; }
        t(a, b, c) { this.I.push(a, b, c); }
        q(a, b, c, d) { this.I.push(a, b, c, a, c, d); }
        grid(a, nu, nv) { for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = a + j * (nu + 1) + i; this.q(p, p + 1, p + nu + 2, p + nu + 1); } }
        // 1 枚の格子の中では巻き順がそろっている。面全体の向きを合計で決めて、外（dir）へ向ける
        // 【対策】三角形ごとに外向きを判定すると、角の近くで判定を誤り、面に穴が開く
        face(i0, dir) {
            const { P, I } = this; let s = 0;
            for (let t = i0; t < I.length; t += 3) { const p = (k) => [P[I[t + k] * 3], P[I[t + k] * 3 + 1], P[I[t + k] * 3 + 2]], a = p(0); s += vdot(vcross(vsub(p(1), a), vsub(p(2), a)), dir); }
            if (s < 0) for (let t = i0; t < I.length; t += 3) { const k = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = k; }
        }
        // 面の向きから法線を作り直す（格子を直接ゆがめた物）。start 以降だけ
        smoothNormals(start) {
            const { P, N, I } = this;
            for (let i = start * 3; i < N.length; i++) N[i] = 0;
            for (let t = 0; t < I.length; t += 3) {
                const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3; if (I[t] < start) continue;
                const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
                const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
                for (const q of [a, b, c]) { N[q] += x; N[q + 1] += y; N[q + 2] += z; }
            }
            weld(P, N, start);
            for (let i = start * 3; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
        }
        mesh(name, scene, glow, k) {
            const P = Float32Array.from(this.P), N = Float32Array.from(this.N), I = Uint32Array.from(this.I), C = Float32Array.from(this.C);
            orient(P, I, N);
            return makeMesh(name, P, I, N, Float32Array.from(this.U), C, scene, glow ? bakeGlow(glow, P, N, C, k) : null);
        }
    }
    // 同じ位置の頂点の法線をそろえる（継ぎ目の筋を消す）
    function weld(P, N, start) {
        const map = new Map();
        for (let i = start || 0; i < P.length / 3; i++) {
            const k = Math.round(P[i * 3] * 4096) + "," + Math.round(P[i * 3 + 1] * 4096) + "," + Math.round(P[i * 3 + 2] * 4096), a = map.get(k);
            if (a) a.push(i); else map.set(k, [i]);
        }
        for (const a of map.values()) if (a.length > 1) {
            let x = 0, y = 0, z = 0; for (const i of a) { x += N[i * 3]; y += N[i * 3 + 1]; z += N[i * 3 + 2]; }
            for (const i of a) { N[i * 3] = x; N[i * 3 + 1] = y; N[i * 3 + 2] = z; }
        }
    }
    // 頂点ごとに光の回り込みを焼く
    function bakeGlow(glow, P, N, C, k) {
        const n = P.length / 3, G = new Float32Array(n * 4), o = [0, 0, 0, 0];
        for (let i = 0; i < n; i++) {
            glow.at(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], o);
            const f = k ? k(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) : 1;
            G[i * 4] = o[0] * f; G[i * 4 + 1] = o[1] * f; G[i * 4 + 2] = o[2] * f; G[i * 4 + 3] = o[3];
        }
        return G;
    }

    const TexLab = {
        // fill(画素, w, h)。linear = 色ではないもの（粗さ・法線）
        make(name, w, h, scene, fill, linear, clampU, clampV) {
            const dt = new BABYLON.DynamicTexture(name, { width: w, height: h }, scene, true), ctx = dt.getContext(), img = ctx.createImageData(w, h);
            fill(img.data, w, h); ctx.putImageData(img, 0, 0); dt.update(false);
            dt.wrapU = clampU ? 0 : 1; dt.wrapV = clampV ? 0 : 1;
            // 【対策】粗さや法線を sRGB 扱いのまま渡すと線形化され、狙いより光る
            if (linear) dt.gammaSpace = false;
            dt.anisotropicFilteringLevel = 16;
            return dt;
        },
        // 高さ場 → 法線（両軸とも周期）
        normal(name, w, h, H, k, scene) {
            return this.make(name, w, h, scene, (d) => {
                for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
                    const c = y * w, nx = (H[c + (x + w - 1) % w] - H[c + (x + 1) % w]) * k, ny = (H[((y + 1) % h) * w + x] - H[((y + h - 1) % h) * w + x]) * k, l = Math.hypot(nx, ny, 1), i = (c + x) * 4;
                    d[i] = (nx / l * .5 + .5) * 255; d[i + 1] = (ny / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255;
                }
            }, true);
        }
    };
    function px(d, i, r, g, b) { d[i] = clamp(r, 0, 1) * 255; d[i + 1] = clamp(g, 0, 1) * 255; d[i + 2] = clamp(b, 0, 1) * 255; d[i + 3] = 255; }
    // =================================================================
    // 2. Plate : 皿（回転体。楕円・輪花も同じ式から）
    // =================================================================
    // 見込みは平らで、壁がゆるく立ち上がり、リムが外へ登って口縁で丸く返る
    const plateTop = monoSpline(
        [0, PLATE.wellR * .45, PLATE.wellR, PLATE.wellR + .7, mix(PLATE.wellR, PLATE.wallR, .62), PLATE.wallR, mix(PLATE.wallR, PLATE.R, .5), PLATE.R - .16],
        [PLATE.wellY, PLATE.wellY + .004, PLATE.wellY + .03, PLATE.wellY + .16, mix(PLATE.wellY, PLATE.rimY - .20, .66), PLATE.rimY - .20, PLATE.rimY - .08, PLATE.rimY]);
    const plateTab = new Float64Array(420); for (let i = 0; i < 420; i++) plateTab[i] = plateTop(Math.min(i * .05, PLATE.R - .16));
    function plateY(r) { const k = r / .05, i = k | 0; if (i >= 418) return 0; const f = k - i; return plateTab[i] + (plateTab[i + 1] - plateTab[i]) * f; }
    // (x, z) での皿の上面。皿の外は卓
    function floorAt(x, z) { const r = Math.hypot(x / PLATE.sx, z / PLATE.sz); return r < PLATE.R ? plateY(r) : 0; }
    // 麺の物理が使う形: g = [高さ, dy/dx, dy/dz]
    function floorGrad(x, z, g) {
        const u = x / PLATE.sx, w = z / PLATE.sz, r = Math.sqrt(u * u + w * w);
        if (r > PLATE.R) { g[0] = 0; g[1] = 0; g[2] = 0; return; }
        g[0] = plateY(r); const s = (plateY(r + .05) - plateY(Math.max(0, r - .05))) / (r < .05 ? .05 + r : .1);
        g[1] = r > 1e-6 ? s * u / r / PLATE.sx : 0; g[2] = r > 1e-6 ? s * w / r / PLATE.sz : 0;
    }
    function buildPlate(scene, look, glow, stain) {
        // 断面: 上面（中心→外）→ 口縁 → 下面（外→内）→ 高台 → 中心
        const pts = [], lip = PLATE.R - .16, yc = PLATE.rimY - .16, NT = 84;
        for (let i = 0; i <= NT; i++) { const t = i / NT, r = lip * (t + .08 * Math.sin(t * Math.PI) * Math.sin(t * TAU)); pts.push([r, plateTop(r), 1]); }
        for (let i = 1; i < 12; i++) { const a = Math.PI / 2 - Math.PI * i / 12; pts.push([lip + .16 * Math.cos(a), yc + .16 * Math.sin(a), 2]); }
        const foot = PLATE.wellR * .86, under = (r) => plateTop(r) - mix(.48, .32, smooth(PLATE.wellR, PLATE.wallR, r));
        for (let i = 0; i <= 36; i++) { const r = mix(lip, foot + .42, i / 36); pts.push([r, under(r), 3]); }
        pts.push([foot + .14, .11, 3], [foot, 0, 3], [foot - .36, 0, 3], [foot - .48, .09, 3], [foot - .62, under(foot - .62), 3]);
        for (let i = 1; i <= 8; i++) { const r = (foot - .62) * (1 - i / 8); pts.push([r, under(r), 3]); }
        const n = pts.length, s = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const len = s[n - 1], NS = 208, geo = new Geo(), white = [1, 1, 1];
        for (let k = 0; k <= NS; k++) {
            const th = k / NS * TAU, c = Math.cos(th), q = Math.sin(th);
            for (let i = 0; i < n; i++) {
                const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], r = pts[i][0];
                let nr = -(b[1] - a[1]), ny = b[0] - a[0]; if (i === 0) { nr = 0; ny = 1; } if (i === n - 1) { nr = 0; ny = -1; }
                // 【対策】完全な真円だと縁の照りが定規の線になる。リムにだけ僅かなゆがみ
                let w = 1 + .0032 * (Math.cos(3 * th + .7) * .6 + Math.sin(5 * th + 1.9) * .4);
                if (look.petals) w += .021 * (Math.pow(Math.abs(Math.sin(look.petals * th / 2)), .5) - .75);
                w = mix(1, w, smooth(PLATE.wallR - (look.petals ? 1.4 : 0), PLATE.R, r));
                geo.v([r * w * c * PLATE.sx, pts[i][1], r * w * q * PLATE.sz], [nr * c / PLATE.sx, ny, nr * q / PLATE.sz], k / NS, s[i] / len, white);
            }
        }
        for (let k = 0; k < NS; k++) for (let i = 0; i < n - 1; i++) { const a = k * n + i; geo.q(a, a + 1, a + n + 1, a + n); }
        const mesh = geo.mesh("plate", scene, glow);
        // --- 釉薬の色と粗さ。汚れ（ソースの跡・油）もここへ焼く ---
        const W = 2048, H = 512, alb = lin3(look.albedo), A = new Uint8ClampedArray(W * H * 4), O = new Uint8ClampedArray(W * H * 4);
        let j = 0;
        for (let y = 0; y < H; y++) {
            const sv = (y + .5) / H * len; while (j < n - 2 && s[j + 1] < sv) j++;
            const r = mix(pts[j][0], pts[j + 1][0], clamp((sv - s[j]) / Math.max(1e-6, s[j + 1] - s[j]), 0, 1)), kind = pts[j][2];
            for (let x = 0; x < W; x++) {
                const th = (x + .5) / W * TAU, X = r * Math.cos(th) * PLATE.sx, Z = r * Math.sin(th) * PLATE.sz, i = (y * W + x) * 4;
                const m = 1 + .035 * (fbm2(X * .5 + 3, Z * .5, 41, 2) - .5);
                let c = [alb[0] * m, alb[1] * m, alb[2] * m], rough = look.rough;
                if (look.band && kind !== 3) {
                    const B = look.band, w = smooth(B.r0 - B.blur, B.r0 + B.blur, r), d = fbm2(X * 1.4, Z * 1.4, 21, 3);
                    c = mix3(c, mix3(lin3(B.col), lin3(B.dark), clamp(.2 + .9 * (d - .4) + .5 * smooth(B.r1 - 1.2, B.r1, r), 0, 1)), w);
                }
                if (look.line && kind !== 3) {
                    // 手描きの線は太さがわずかに揺れ、釉の下で縁がにじむ
                    const L = look.line, e = .03 * (n1(th * 9, 5) - .5), w = smooth(L.r0 + e - .035, L.r0 + e + .035, r) * (L.r1 ? smooth(L.r1 + e + .035, L.r1 + e - .035, r) : 1);
                    c = mix3(c, lin3(L.col), w * (.86 + .14 * n1(th * 23, 9)));
                }
                if (look.dots && kind === 1) {
                    const B = look.dots, st = TAU / B.n, a = (th - Math.round(th / st) * st) * r, w = smooth(B.size, B.size * .6, Math.hypot(r - B.r, a));
                    if (w > 0) c = mix3(c, lin3(B.col), w * .85);
                }
                if (stain && kind === 1) { const q = stain(X, Z, c, rough); if (q !== null) rough = q; }
                A[i] = l2s(c[0]) * 255; A[i + 1] = l2s(c[1]) * 255; A[i + 2] = l2s(c[2]) * 255; A[i + 3] = 255;
                O[i] = 255; O[i + 1] = rough * 255; O[i + 2] = 0; O[i + 3] = 255;
            }
        }
        const m = new BABYLON.PBRMaterial("plateMat", scene, true);
        m.albedoColor = new BABYLON.Color3(1, 1, 1); m.metallic = 0; m.roughness = 1;
        m.albedoTexture = TexLab.make("plateA", W, H, scene, (d) => d.set(A), false, false, true);
        m.metallicTexture = TexLab.make("plateO", W, H, scene, (d) => d.set(O), true, false, true);
        m.useRoughnessFromMetallicTextureGreen = true; m.useRoughnessFromMetallicTextureAlpha = false; m.useMetallnessFromMetallicTextureBlue = true;
        // 釉薬は地の上に乗った薄いガラス。鋭い映り込みはこの層が持つ
        m.clearCoat.isEnabled = true; m.clearCoat.intensity = look.coat === undefined ? .8 : look.coat; m.clearCoat.roughness = look.coatRough || .05;
        glaze(m, {}); mesh.material = m; mesh.texs = [m.albedoTexture, m.metallicTexture];
        return mesh;
    }
    // =================================================================
    // 3. Rods : 麺の物理 ★
    // =================================================================
    // 麺 1 本を「伸びない・曲げに弱い・太さのある紐」として解く。
    //   ・長さ   … 隣り合う点の距離を保つ（位置ベース拘束）
    //   ・曲げ   … p[i-1] - 2p[i] + p[i+1] を 0 へ引く弾性。強さは「自重で垂れる
    //              長さ」Lb = (EI/ρgA)^(1/3) で決める。ゆでた麺は 1.0〜1.6cm
    //   ・接触   … 点どうしではなく線分どうしの最短距離。点だけで見ると、
    //              刻みの途中で交差した麺が素通りして溶け合う
    //   ・摩擦   … 接触点の横すべりを、押し返した量 × μ まで止める。これが無いと
    //              山は数秒で平らに潰れる
    //   ・粘り   … 触れかけた麺は濡れた面どうしで吸い付く。束のまま流れるのはこれ
    // 小さい刻みで拘束を 1 回ずつ解く（反復を増やすより刻みを割るほうが固く決まる）
    class Rods {
        constructor(opt) {
            const h = Math.sqrt(G.heap);         // 高く盛るときは麺を締めておく（滑りにくく、ほどけにくい）
            this.R = opt.R; this.L = opt.seg;
            this.mu = opt.mu * h; this.muP = opt.muPlate * h; this.stick = opt.stick * h;
            this.Lb = opt.Lb || 1.3;
            this.gh2 = opt.gh2 || 0.0044;        // 1 刻みぶんの落下 g·h² [cm]
            this.damp = opt.damp || 0.985;
            this.floor = opt.floor;              // (x, z) → 皿の上面。gx, gz は数値微分
            this.strands = []; this.n = 0;
        }
        // 具・フォークの距離を、近くの升目にだけ登録する（全部の麺が全部の具を見ると重い）
        solids(list) {
            const N = 44, M = 30, c = .5, g = [0, 0, 0], at = this.og = new Int16Array(N * M * N).fill(-1), L = this.ol = [];
            for (const o of list) for (let k = 0; k < N; k++) for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
                const x = (i + .5) * c - 11, y = (j + .5) * c, z = (k + .5) * c - 11, r = o.rad + this.R + .5;
                if ((x - o.c[0]) ** 2 + (y - o.c[1]) ** 2 + (z - o.c[2]) ** 2 > r * r || o.sdf(x, y, z, g) > this.R + .46) continue;
                const p = (k * M + j) * N + i; if (at[p] < 0) { at[p] = L.length; L.push([]); } L[at[p]].push(o);
            }
        }
        near(x, y, z) {
            const i = (x + 11) * 2 | 0, j = y * 2 | 0, k = (z + 11) * 2 | 0; if (!this.og || i < 0 || j < 0 || k < 0 || i > 43 || j > 29 || k > 43) return null;
            const p = this.og[(k * 30 + j) * 44 + i]; return p < 0 ? null : this.ol[p];
        }
        add(pts, meta) {
            const s = Object.assign({ off: this.n, n: pts.length / 3, src: pts }, meta || {});
            this.n += s.n; this.strands.push(s);
            return s;
        }
        // 点の配列を確保し直す（後から麺を足すときも、既にある麺の位置は保つ）
        init() {
            const N = this.n, P = new Float64Array(N * 3), Q = new Float64Array(N * 3), W = new Float64Array(N).fill(1);
            const last = new Uint8Array(N), sid = new Int32Array(N);
            this.strands.forEach((s, k) => {
                if (s.src) { P.set(s.src, s.off * 3); Q.set(s.src, s.off * 3); s.src = null; }
                else {
                    P.set(this.P.subarray(s.off * 3, (s.off + s.n) * 3), s.off * 3);
                    Q.set(P.subarray(s.off * 3, (s.off + s.n) * 3), s.off * 3);
                    W.set(this.W.subarray(s.off, s.off + s.n), s.off);
                }
                last[s.off + s.n - 1] = 1;
                for (let i = 0; i < s.n; i++) sid[s.off + i] = k;
            });
            this.P = P; this.Q = Q; this.W = W; this.last = last; this.sid = sid;
            this.pairs = new Int32Array(1 << 18); this.st = new Float64Array(1 << 18); this.np = 0;
            this.dirty = true;
        }
        // 近接する線分の対を集める。線分の中点をマス目の順に並べ替えてから、
        // 隣り合うマスどうしだけを比べる（連結リストで飛び回るより 3 倍速い）
        rebuild(margin) {
            const { P, W, last, L, R, sid } = this, N = this.n;
            const reach = 2 * R + margin, cs = L * .72 + reach, inv = 1 / cs, near = reach * reach, far = (L * .72 + reach) * (L * .72 + reach);
            if (!this.cell || this.cell.length < N) { this.mx = new Float64Array(N * 3); this.cell = new Int32Array(N); this.ord = new Int32Array(N); this.sm = new Float64Array(N * 3); }
            const { mx, cell, ord, sm } = this;
            let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9, ns = 0;
            for (let i = 0; i < N; i++) {
                if (last[i]) continue;
                const a = i * 3, x = (P[a] + P[a + 3]) * .5, y = (P[a + 1] + P[a + 4]) * .5, z = (P[a + 2] + P[a + 5]) * .5;
                mx[a] = x; mx[a + 1] = y; mx[a + 2] = z;
                if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z;
            }
            const nx = Math.floor((x1 - x0) * inv) + 3, ny = Math.floor((y1 - y0) * inv) + 3, nz = Math.floor((z1 - z0) * inv) + 3, cells = nx * ny * nz;
            if (!this.start || this.start.length < cells + 1) this.start = new Int32Array(Math.ceil(cells * 1.4) + 1);
            const start = this.start; start.fill(0, 0, cells + 1);
            for (let i = 0; i < N; i++) {
                if (last[i]) continue;
                const a = i * 3, c = ((Math.floor((mx[a + 2] - z0) * inv) + 1) * ny + Math.floor((mx[a + 1] - y0) * inv) + 1) * nx + Math.floor((mx[a] - x0) * inv) + 1;
                cell[i] = c; start[c + 1]++; ns++;
            }
            for (let c = 0; c < cells; c++) start[c + 1] += start[c];
            for (let i = N - 1; i >= 0; i--) {
                if (last[i]) continue;
                const p = --start[cell[i] + 1], a = i * 3, b = p * 3;
                ord[p] = i; sm[b] = mx[a]; sm[b + 1] = mx[a + 1]; sm[b + 2] = mx[a + 2];
            }
            // 上の減算で start[c + 1] が「マス c の先頭」になっている
            let pr = this.pairs, st = this.st, np = 0;
            const skip = Math.ceil(Math.PI * R / L) + 1;
            const nb = [1, nx - 1, nx, nx + 1];
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) nb.push(nx * ny + dy * nx + dx);
            for (let u = 0; u < ns; u++) {
                const i = ord[u], c = cell[i], x = sm[u * 3], y = sm[u * 3 + 1], z = sm[u * 3 + 2], a = i * 3, si = sid[i];
                const ux = P[a + 3] - P[a], uy = P[a + 4] - P[a + 1], uz = P[a + 5] - P[a + 2], A = ux * ux + uy * uy + uz * uz, still = W[i] === 0 && W[i + 1] === 0;
                for (let q = -1; q < 13; q++) {
                    let v, e;
                    if (q < 0) { v = u + 1; e = c + 2 <= cells ? start[c + 2] : ns; }
                    else { const k = c + nb[q]; v = start[k + 1]; e = k + 2 <= cells ? start[k + 2] : ns; }
                    for (; v < e; v++) {
                        const w = v * 3, dx = sm[w] - x, dy = sm[w + 1] - y, dz = sm[w + 2] - z;
                        if (dx * dx + dy * dy + dz * dz > far) continue;
                        const j = ord[v];
                        if (still && W[j] === 0 && W[j + 1] === 0) continue;      // 止めてある麺どうしは見ない
                        if (sid[j] === si && j - i <= skip && i - j <= skip) continue;
                        const b = j * 3;
                        const vx = P[b + 3] - P[b], vy = P[b + 4] - P[b + 1], vz = P[b + 5] - P[b + 2];
                        const rx = P[a] - P[b], ry = P[a + 1] - P[b + 1], rz = P[a + 2] - P[b + 2];
                        const E = vx * vx + vy * vy + vz * vz, B = ux * vx + uy * vy + uz * vz;
                        const C = ux * rx + uy * ry + uz * rz, F = vx * rx + vy * ry + vz * rz, D = A * E - B * B;
                        let s = D > 1e-3 * A * E ? (B * F - C * E) / D : .5; if (s < 0) s = 0; else if (s > 1) s = 1;
                        let t = (B * s + F) / E;
                        if (t < 0) { t = 0; s = -C / A; if (s < 0) s = 0; else if (s > 1) s = 1; } else if (t > 1) { t = 1; s = (B - C) / A; if (s < 0) s = 0; else if (s > 1) s = 1; }
                        const ex = rx + ux * s - vx * t, ey = ry + uy * s - vy * t, ez = rz + uz * s - vz * t;
                        if (ex * ex + ey * ey + ez * ez > near) continue;
                        if (np + 2 > pr.length) {
                            const g = new Int32Array(pr.length * 2), h = new Float64Array(pr.length * 2);
                            g.set(pr); h.set(st); pr = this.pairs = g; st = this.st = h;
                        }
                        // 平行に並んだ対は真ん中で支える（端で支えると交互に跳ねる）
                        if (D < 2e-2 * A * E) { s = .5; t = (B * .5 + F) / E; t = t < 0 ? 0 : t > 1 ? 1 : t; }
                        st[np] = s; pr[np++] = i; st[np] = t; pr[np++] = j;
                    }
                }
            }
            this.np = np;
        }
        // 1 刻み
        step(k) {
            const { P, Q, W, last, L, R, gh2, damp } = this, N = this.n;
            // 予測
            const vmax = 0.10;
            for (let i = 0; i < N; i++) {
                const a = i * 3;
                if (W[i] === 0) { Q[a] = P[a]; Q[a + 1] = P[a + 1]; Q[a + 2] = P[a + 2]; continue; }
                let vx = (P[a] - Q[a]) * damp, vy = (P[a + 1] - Q[a + 1]) * damp - gh2, vz = (P[a + 2] - Q[a + 2]) * damp;
                const v2 = vx * vx + vy * vy + vz * vz;
                if (v2 > vmax * vmax) { const f = vmax / Math.sqrt(v2); vx *= f; vy *= f; vz *= f; }
                Q[a] = P[a]; Q[a + 1] = P[a + 1]; Q[a + 2] = P[a + 2];
                P[a] += vx; P[a + 1] += vy; P[a + 2] += vz;
            }
            // 曲げ
            const at = (L * L * L * L) / (this.Lb * this.Lb * this.Lb * gh2);
            for (let i = 1; i < N - 1; i++) {
                if (last[i] || last[i - 1]) continue;
                const a = i * 3, w0 = W[i - 1], w1 = W[i], w2 = W[i + 1], wd = w0 + 4 * w1 + w2;
                if (wd === 0) continue;
                const f = -1 / (wd + at);
                const lx = (P[a - 3] - 2 * P[a] + P[a + 3]) * f, ly = (P[a - 2] - 2 * P[a + 1] + P[a + 4]) * f, lz = (P[a - 1] - 2 * P[a + 2] + P[a + 5]) * f;
                P[a - 3] += w0 * lx; P[a - 2] += w0 * ly; P[a - 1] += w0 * lz;
                P[a] -= 2 * w1 * lx; P[a + 1] -= 2 * w1 * ly; P[a + 2] -= 2 * w1 * lz;
                P[a + 3] += w2 * lx; P[a + 4] += w2 * ly; P[a + 5] += w2 * lz;
            }
            this.contacts();
            this.collide();
            // 長さ（向きを交互に変えて掃く。片側からだけだと端が遅れて伸びる）
            for (let pass = 0; pass < 2; pass++) {
                const fw = ((k + pass) & 1) === 0;
                for (let c = 0; c < N - 1; c++) {
                    const i = fw ? c : N - 2 - c;
                    if (last[i]) continue;
                    const a = i * 3, w0 = W[i], w1 = W[i + 1], ws = w0 + w1;
                    if (ws === 0) continue;
                    const dx = P[a + 3] - P[a], dy = P[a + 4] - P[a + 1], dz = P[a + 5] - P[a + 2];
                    const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9, f = (d - L) / (d * ws);
                    P[a] += dx * f * w0; P[a + 1] += dy * f * w0; P[a + 2] += dz * f * w0;
                    P[a + 3] -= dx * f * w1; P[a + 4] -= dy * f * w1; P[a + 5] -= dz * f * w1;
                }
            }
        }
        // 接触点は近接対を作ったときの位置を数刻みだけ使い回す。毎回求め直すより 2 倍速く、
        // 数刻みの動きは麺の太さの 1 割もないので結果は変わらない
        contacts() {
            const { P, Q, W, pairs, st, np, R, mu, stick } = this, D2 = 2 * R, g = stick > 0 ? D2 + R * .34 : D2, g2 = g * g;
            for (let q = 0; q < np; q += 2) {
                const a = pairs[q] * 3, b = pairs[q + 1] * 3, s = st[q], t = st[q + 1];
                const p0 = P[a], p1 = P[a + 1], p2 = P[a + 2], q0 = P[b], q1 = P[b + 1], q2 = P[b + 2];
                let ex = p0 - q0 + (P[a + 3] - p0) * s - (P[b + 3] - q0) * t;
                let ey = p1 - q1 + (P[a + 4] - p1) * s - (P[b + 4] - q1) * t;
                let ez = p2 - q2 + (P[a + 5] - p2) * s - (P[b + 5] - q2) * t;
                const d2 = ex * ex + ey * ey + ez * ez;
                if (d2 > g2 || d2 < 1e-10) continue;
                const i = pairs[q], j = pairs[q + 1];
                const d = Math.sqrt(d2);
                const a0 = 1 - s, b0 = 1 - t, w0 = W[i], w1 = W[i + 1], w2 = W[j], w3 = W[j + 1];
                const ws = w0 * a0 * a0 + w1 * s * s + w2 * b0 * b0 + w3 * t * t;
                if (ws === 0) continue;
                ex /= d; ey /= d; ez /= d;
                const pen = D2 - d;
                let lam = (pen > 0 ? pen * .9 : pen * stick) / ws;
                let fx = ex * lam, fy = ey * lam, fz = ez * lam;
                if (pen > 0 || stick > 0) {
                    // 摩擦: この刻みで生じた横すべり
                    const sx = (P[a] - Q[a]) * a0 + (P[a + 3] - Q[a + 3]) * s - (P[b] - Q[b]) * b0 - (P[b + 3] - Q[b + 3]) * t;
                    const sy = (P[a + 1] - Q[a + 1]) * a0 + (P[a + 4] - Q[a + 4]) * s - (P[b + 1] - Q[b + 1]) * b0 - (P[b + 4] - Q[b + 4]) * t;
                    const sz = (P[a + 2] - Q[a + 2]) * a0 + (P[a + 5] - Q[a + 5]) * s - (P[b + 2] - Q[b + 2]) * b0 - (P[b + 5] - Q[b + 5]) * t;
                    const sn = sx * ex + sy * ey + sz * ez;
                    const tx = sx - sn * ex, ty = sy - sn * ey, tz = sz - sn * ez, tl = Math.sqrt(tx * tx + ty * ty + tz * tz);
                    const lim = mu * (pen > 0 ? pen : 0) + stick * .012;
                    if (tl > 1e-9) { const f = -(tl < lim ? 1 : lim / tl) / ws; fx += tx * f; fy += ty * f; fz += tz * f; }
                }
                let c = w0 * a0; P[a] += fx * c; P[a + 1] += fy * c; P[a + 2] += fz * c;
                c = w1 * s; P[a + 3] += fx * c; P[a + 4] += fy * c; P[a + 5] += fz * c;
                c = w2 * b0; P[b] -= fx * c; P[b + 1] -= fy * c; P[b + 2] -= fz * c;
                c = w3 * t; P[b + 3] -= fx * c; P[b + 4] -= fy * c; P[b + 5] -= fz * c;
            }
        }
        collide() {
            const { P, Q, W, R, muP, floor, og } = this, N = this.n;
            const g = [0, 0, 0];
            for (let i = 0; i < N; i++) {
                if (W[i] === 0) continue;
                const a = i * 3, x = P[a], y = P[a + 1], z = P[a + 2];
                if (y < 4.2) {
                    floor(x, z, g);                      // g = [高さ, dy/dx, dy/dz]
                    const il = 1 / Math.sqrt(1 + g[1] * g[1] + g[2] * g[2]), pen = R - (y - g[0]) * il;
                    if (pen > 0) {
                        const nx = -g[1] * il, ny = il, nz = -g[2] * il;
                        P[a] += nx * pen; P[a + 1] += ny * pen; P[a + 2] += nz * pen;
                        const sx = P[a] - Q[a], sy = P[a + 1] - Q[a + 1], sz = P[a + 2] - Q[a + 2], sn = sx * nx + sy * ny + sz * nz;
                        const tx = sx - sn * nx, ty = sy - sn * ny, tz = sz - sn * nz, tl = Math.sqrt(tx * tx + ty * ty + tz * tz), lim = muP * pen;
                        if (tl > 1e-9) { const f = tl < lim ? 1 : lim / tl; P[a] -= tx * f; P[a + 1] -= ty * f; P[a + 2] -= tz * f; }
                    }
                }
                if (!og) continue;
                const list = this.near(x, y, z); if (!list) continue;
                for (const o of list) {
                    const sd = o.sdf(x, y, z, g), pen = R + .004 - sd;      // g = 外向きの勾配
                    if (pen <= 0) continue;
                    P[a] += g[0] * pen; P[a + 1] += g[1] * pen; P[a + 2] += g[2] * pen;
                    const sx = P[a] - Q[a], sy = P[a + 1] - Q[a + 1], sz = P[a + 2] - Q[a + 2], sn = sx * g[0] + sy * g[1] + sz * g[2];
                    const tx = sx - sn * g[0], ty = sy - sn * g[1], tz = sz - sn * g[2], tl = Math.sqrt(tx * tx + ty * ty + tz * tz), lim = .5 * pen;
                    if (tl > 1e-9) { const f = tl < lim ? 1 : lim / tl; P[a] -= tx * f; P[a + 1] -= ty * f; P[a + 2] -= tz * f; }
                }
            }
        }
        // steps 刻み進める。every 刻みごとに近接対を作り直す
        run(steps, every, margin, before) {
            for (let k = 0; k < steps; k++) {
                if (before) before(k, steps);
                if (k % every === 0) this.rebuild(margin);
                this.step(k);
            }
        }
    }
    // =================================================================
    // 4. Tongs : 盛り付け。トングでつまみ上げ、回しながら下ろして放す ★
    // =================================================================
    // 【対策】麺の経路を式で描くと（渦＋ノイズ）、どう混ぜても「巻いた毛糸」か
    //         「干し草」になる。実物の盛りは、つまんだ麺の下側が皿に着いて折り
    //         返し、回しながら積もり、最後につまんでいた頂が乗る——という手順が
    //         形を決めている。だから手順のほうを再現する。
    //         麺は一人前（乾麺 100g）を実物の本数と長さで全部作り、芯で水増ししない
    function tongs(rods, rng, o) {
        // 高く盛る = 束を細く持ち、同じ所へ強くねじって落とす。低く盛る = 広げて輪を描く
        const hp = G.heap, D = rods.R * 2, L = rods.L, n0 = Math.round(o.len / L) + 1, grips = [];
        const per = Math.max(3, Math.floor(2 * o.width / hp / (D * 1.06)));
        const c0 = Math.cos(o.yaw || 0), s0 = Math.sin(o.yaw || 0);
        for (let k = 0; k < o.count; k++) {
            // トングの爪に掛かる位置: 幅方向へ並び、何層にも重なる
            const layer = Math.floor(k / per), col = k % per, rr = .45 + layer * D * 1.03, arc = Math.PI * rr;
            const u = (col - (per - 1) / 2 + (layer & 1 ? .5 : 0)) * D * 1.06;
            const n = Math.round(n0 * rng.range(.82, 1)), gi = Math.round(n * rng.range(.5 - o.uneven, .5 + o.uneven));
            const pts = new Float64Array(n * 3);
            for (let i = 0; i < n; i++) {
                const s = (i - gi) * L;
                let w, y;
                if (Math.abs(s) < arc / 2) { const a = s / rr; w = Math.sin(a) * rr; y = o.y0 + Math.cos(a) * rr - .45; }
                else { w = Math.sign(s) * rr; y = o.y0 - .45 - (Math.abs(s) - arc / 2); }
                const px = u + rng.range(-.01, .01), pz = w + rng.range(-.01, .01);
                pts[i * 3] = o.x + px * c0 - pz * s0; pts[i * 3 + 1] = y; pts[i * 3 + 2] = o.z + px * s0 + pz * c0;
            }
            grips.push({ s: rods.add(pts, { tone: rng.range(-1, 1), seed: rng.int(1 << 20) }), gi });
        }
        rods.init();
        const hold = [];
        for (const g of grips) for (let d = -2; d <= 2; d++) {
            const i = g.s.off + g.gi + d, a = i * 3;
            rods.W[i] = 0; hold.push([i, rods.P[a] - o.x, rods.P[a + 1], rods.P[a + 2] - o.z]);
        }
        const T = Math.round((o.y0 - o.y1) / o.speed), turn = o.turn * Math.PI / 180 * Math.sqrt(hp);
        rods.damp = .985;
        rods.run(T, 5, .11, (k) => {
            const t = (k + 1) / T, a = turn * t, c = Math.cos(a), s = Math.sin(a), dy = (o.y1 - o.y0) * t;
            // 手首の回転に合わせて、下ろす位置も小さな円を描く。終わりは中心へ戻す
            const e = o.orbit / (hp * hp) * Math.sin(Math.min(1, t * 1.15) * Math.PI), ox = o.x + Math.cos(a + (o.yaw || 0)) * e, oz = o.z + Math.sin(a + (o.yaw || 0)) * e;
            for (let q = 0; q < hold.length; q++) {
                const h = hold[q], b = h[0] * 3;
                rods.P[b] = ox + h[1] * c - h[3] * s; rods.P[b + 1] = h[2] + dy; rods.P[b + 2] = oz + h[1] * s + h[3] * c;
            }
        });
        for (const h of hold) rods.W[h[0]] = 1;
    }
    // 落ち着かせる。最後は強く減衰させ、長さと重なりの残りを取り切る
    function settle(rods, steps, tail) {
        rods.damp = .97; rods.run(steps, 5, .1);
        rods.damp = .80; rods.gh2 *= .5; rods.run(tail || 30, 6, .08); rods.gh2 *= 2;
    }
    // =================================================================
    // 5. Light : 撮影台の環境光と、隙間への光の回り込み ★
    // =================================================================
    // 料理写真の光は「左奥の大きな窓」＋「手前右の白い板」＋「暗い部屋」。
    // 濡れた麺の照りは、この窓の形がそのまま映ったもの。画像は使わず式で作る。
    const KEY = { dir: vnorm([0.50, -0.86, -0.46]), col: [1.0, 0.965, 0.905], E: 3.3 };     // 光が進む向き / 色 / 照度
    const PANES = [
        // 中心の方位・仰角 [度], 半幅, 半高, 明るさ, 色, 桟
        { az: 131, el: 42, hu: .30, hv: .30, L: 19, col: [1.00, 1.00, 1.02], bar: .030 },    // 窓
        { az: 52, el: 30, hu: .10, hv: .40, L: 7.0, col: [1.00, .97, .92], bar: 0 },         // 右奥の細い窓
        { az: -42, el: 26, hu: .66, hv: .46, L: 1.55, col: [1.00, .97, .93], bar: 0 },       // 手前右の白い板
        { az: -100, el: 66, hu: .85, hv: .42, L: 1.7, col: [1.00, .98, .95], bar: 0 }        // 真上の弱い面光（金属と釉薬の明るさを作る）
    ].map((p) => {
        const a = p.az * Math.PI / 180, e = p.el * Math.PI / 180;
        const c = [Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)], r = vnorm(vcross([0, 1, 0], c));
        return Object.assign(p, { c, r, u: vcross(c, r) });
    });
    function studio(x, y, z, out) {
        const up = y > 0 ? y : 0, dn = y < 0 ? -y : 0;
        // 部屋: 天井は明るめ、壁は暖かい灰、床（卓の照り返し）は暗い
        const w = .20 + .34 * Math.pow(up, 1.3) - .10 * dn;
        out[0] = w * 1.03; out[1] = w; out[2] = w * .94;
        for (let k = 0; k < PANES.length; k++) {
            const p = PANES[k], t = x * p.c[0] + y * p.c[1] + z * p.c[2];
            if (t < .2) continue;
            const u = (x * p.r[0] + y * p.r[1] + z * p.r[2]) / t, v = (x * p.u[0] + y * p.u[1] + z * p.u[2]) / t;
            const s = smooth(p.hu, p.hu * .90, Math.abs(u)) * smooth(p.hv, p.hv * .90, Math.abs(v));
            if (s <= 0) continue;
            // 桟（十字）と、上ほど明るい空
            const b = p.bar ? smooth(p.bar * .5, p.bar, Math.abs(u)) * smooth(p.bar * .5, p.bar, Math.abs(v)) : 1;
            const L = p.L * s * (.12 + .88 * b) * (.80 + .30 * v / p.hv);
            out[0] += L * p.col[0]; out[1] += L * p.col[1]; out[2] += L * p.col[2];
        }
        return out;
    }
    async function makeEnvironment(scene) {
        const S = 128, faces = [], o = [0, 0, 0];
        const D = [(u, v) => [1, -v, -u], (u, v) => [-1, -v, u], (u, v) => [u, 1, v], (u, v) => [u, -1, -v], (u, v) => [u, -v, 1], (u, v) => [-u, -v, -1]];
        for (let f = 0; f < 6; f++) {
            const d = new Float32Array(S * S * 4);
            for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
                const n = vnorm(D[f](2 * (x + .5) / S - 1, 2 * (y + .5) / S - 1)), i = (y * S + x) * 4;
                studio(n[0], n[1], n[2], o); d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; d[i + 3] = 1;
            }
            faces.push(d);
        }
        const env = new BABYLON.RawCubeTexture(scene, faces, S, BABYLON.Constants.TEXTUREFORMAT_RGBA,
            BABYLON.Constants.TEXTURETYPE_FLOAT, true, false, BABYLON.Texture.TRILINEAR_SAMPLINGMODE);
        env.name = "studio"; env.gammaSpace = false;
        env.sphericalPolynomial = BABYLON.CubeMapToSphericalPolynomialTools.ConvertCubeMapToSphericalPolynomial({
            size: S, right: faces[0], left: faces[1], up: faces[2], down: faces[3], front: faces[4], back: faces[5],
            format: BABYLON.Constants.TEXTUREFORMAT_RGBA, type: BABYLON.Constants.TEXTURETYPE_FLOAT, gammaSpace: false });
        // 【対策】ただのミップマップ（平均）だと、粗い面の映り込みが四角いにじみに
        //         なる。粗さごとの正しいぼかし（GGX）を GPU で焼いておく
        try { await new BABYLON.HDRFiltering(scene.getEngine()).prefilter(env); } catch (e) { console.warn("prefilter", e); }
        return env;
    }

    // ---- 光の回り込み ------------------------------------------------------
    // 盛り付けを 3mm の升目の「濃さ」に置き直し、26 方向へ光線を進めて、
    //   ・空（窓と天井）がどれだけ見えるか
    //   ・途中の麺や皿が、どんな色の光を返してくるか
    // を頂点ごとに積分する。
    // 【対策】隙間を黒で暗くする遮蔽だけだと、麺の山は「汚れた毛糸」になる。
    //         実物の隙間は暗いが鮮やかで、麺が麺を照らして橙や黄色に沈む。
    //         暗さと色を同時に出すには、反射光を実際に足すしかない
    const DIR26 = [];
    for (let z = -1; z <= 1; z++) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (x || y || z) DIR26.push(vnorm([x, y, z]));
    const SKY26 = DIR26.map((d) => {
        // その方向のまわりを平均した空の明るさ（窓の縁で当たり外れが出ないように）
        const s = [0, 0, 0], o = [0, 0, 0], r = new Rng(77);
        for (let i = 0; i < 160; i++) {
            const n = vnorm([d[0] + r.range(-.42, .42), d[1] + r.range(-.42, .42), d[2] + r.range(-.42, .42)]);
            studio(n[0], n[1], n[2], o); s[0] += o[0]; s[1] += o[1]; s[2] += o[2];
        }
        return [s[0] / 160, s[1] / 160, s[2] / 160];
    });
    const STEPS = [.30, .30, .32, .36, .42, .52, .70, .95, 1.3, 1.8];
    class Glow {
        constructor(h, half, top, ground, groundCol) {
            this.h = h; this.x0 = -half; this.z0 = -half; this.y0 = 0;
            this.nx = this.nz = Math.ceil(2 * half / h); this.ny = Math.ceil(top / h);
            const n = this.nx * this.ny * this.nz;
            this.S = new Float32Array(n); this.C = new Float32Array(n * 3); this.J = new Float32Array(n * 3); this.K = new Float32Array(n);
            this.ground = ground; this.gc = groundCol;
        }
        // 太さ r・長さ len の棒（または半径 r の粒）を置く。a = 投影面積
        splat(x, y, z, a, c) {
            const { h, nx, ny, nz } = this, u = (x - this.x0) / h - .5, v = (y - this.y0) / h - .5, w = (z - this.z0) / h - .5;
            const i = Math.floor(u), j = Math.floor(v), k = Math.floor(w), f = u - i, g = v - j, e = w - k, s = a / (h * h * h);
            for (let q = 0; q < 8; q++) {
                const X = i + (q & 1), Y = j + ((q >> 1) & 1), Z = k + (q >> 2);
                if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue;
                const m = s * (q & 1 ? f : 1 - f) * ((q >> 1) & 1 ? g : 1 - g) * (q >> 2 ? e : 1 - e), p = (Z * ny + Y) * nx + X;
                this.S[p] += m; this.C[p * 3] += m * c[0]; this.C[p * 3 + 1] += m * c[1]; this.C[p * 3 + 2] += m * c[2];
            }
        }
        dens(x, y, z) {
            const { h, nx, ny, nz, S } = this, u = (x - this.x0) / h - .5, v = (y - this.y0) / h - .5, w = (z - this.z0) / h - .5;
            const i = Math.floor(u), j = Math.floor(v), k = Math.floor(w);
            if (i < 0 || k < 0 || i >= nx - 1 || k >= nz - 1 || j >= ny - 1 || j < -1) return 0;
            const f = u - i, g = v - j, e = w - k, p = (k * ny + (j < 0 ? 0 : j)) * nx + i, q = (k * ny + j + 1) * nx + i, L = ny * nx;
            return (((S[p] * (1 - f) + S[p + 1] * f) * (1 - g) + (S[q] * (1 - f) + S[q + 1] * f) * g) * (1 - e)
                + ((S[p + L] * (1 - f) + S[p + L + 1] * f) * (1 - g) + (S[q + L] * (1 - f) + S[q + L + 1] * f) * g) * e);
        }
        // 灯までの透過率
        toKey(x, y, z, s0) {
            let t = 0, s = s0;
            for (let q = 0; q < STEPS.length; q++) {
                const d = STEPS[q], m = s + d * .5;
                t += this.dens(x - KEY.dir[0] * m, y - KEY.dir[1] * m, z - KEY.dir[2] * m) * d; s += d;
                if (t > 5) break;
            }
            return Math.exp(-t);
        }
        // 光線を 1 本進める。out = [r, g, b, 透過率]
        ray(x, y, z, D, sky, s0, out) {
            const { h, nx, ny, nz, J, S } = this;
            let T = 1, r = 0, g = 0, b = 0, s = s0;
            for (let q = 0; q < STEPS.length; q++) {
                const d = STEPS[q], m = s + d * .5, X = x + D[0] * m, Y = y + D[1] * m, Z = z + D[2] * m;
                s += d;
                if (D[1] < -.2 && Y < 3.0) {
                    const G = this.groundAt(X, Z);
                    if (G && Y < G[0]) { r += T * G[1]; g += T * G[2]; b += T * G[3]; T = 0; break; }
                }
                const i = Math.floor((X - this.x0) / h), j = Math.floor((Y - this.y0) / h), k = Math.floor((Z - this.z0) / h);
                if (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz) { if (D[1] >= 0) break; continue; }
                const p = (k * ny + j) * nx + i;
                if (S[p] < 1e-4) continue;
                const a = 1 - Math.exp(-S[p] * d);
                r += T * a * J[p * 3]; g += T * a * J[p * 3 + 1]; b += T * a * J[p * 3 + 2]; T *= 1 - a;
                if (T < .02) { T = 0; break; }
            }
            out[0] = r + T * sky[0]; out[1] = g + T * sky[1]; out[2] = b + T * sky[2]; out[3] = T;
        }
        groundAt(x, z) {
            const G = this.G; if (!G) return null;
            const i = Math.floor((x + 15) / .5), k = Math.floor((z + 15) / .5);
            return i < 0 || k < 0 || i >= 60 || k >= 60 ? null : G[k * 60 + i];
        }
        // 皿の明るさと、升目ごとの照り返しを求める（2 回はね返す）
        solve() {
            const { h, nx, ny, nz, S, C, J, K } = this, o = [0, 0, 0, 0], Ek = KEY.col.map((c) => c * KEY.E / Math.PI);
            for (let p = 0; p < S.length; p++) if (S[p] > 1e-4) { C[p * 3] /= S[p]; C[p * 3 + 1] /= S[p]; C[p * 3 + 2] /= S[p]; }
            const G = [];
            for (let k = 0; k < 60; k++) for (let i = 0; i < 60; i++) {
                const x = i * .5 - 14.75, z = k * .5 - 14.75, y = this.ground(x, z), t = this.toKey(x, y + .05, z, .05) * -KEY.dir[1];
                let r = 0, g = 0, b = 0, w = 0;
                for (let q = 0; q < 26; q++) if (DIR26[q][1] > .1) { const c = DIR26[q][1]; this.ray(x, y + .1, z, DIR26[q], SKY26[q], .05, o); r += o[0] * c; g += o[1] * c; b += o[2] * c; w += c; }
                const A = this.gc(x, z);
                G.push([y, A[0] * (r / w + Ek[0] * t), A[1] * (g / w + Ek[1] * t), A[2] * (b / w + Ek[2] * t)]);
            }
            this.G = G;
            const list = [];
            for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = (k * ny + j) * nx + i; if (S[p] > .02) list.push(p, i, j, k); }
            for (let q = 0; q < list.length; q += 4) K[list[q]] = this.toKey(this.x0 + (list[q + 1] + .5) * h, this.y0 + (list[q + 2] + .5) * h, this.z0 + (list[q + 3] + .5) * h, h * .4);
            const N = new Float32Array(J.length);
            for (let it = 0; it < 3; it++) {
                for (let q = 0; q < list.length; q += 4) {
                    const p = list[q], x = this.x0 + (list[q + 1] + .5) * h, y = this.y0 + (list[q + 2] + .5) * h, z = this.z0 + (list[q + 3] + .5) * h;
                    let r = 0, g = 0, b = 0;
                    for (let d = 0; d < 26; d++) { this.ray(x, y, z, DIR26[d], SKY26[d], h * .5, o); r += o[0]; g += o[1]; b += o[2]; }
                    const t = K[p] * .34;
                    N[p * 3] = C[p * 3] * (r / 26 + Ek[0] * t); N[p * 3 + 1] = C[p * 3 + 1] * (g / 26 + Ek[1] * t); N[p * 3 + 2] = C[p * 3 + 2] * (b / 26 + Ek[2] * t);
                }
                J.set(N);
            }
        }
        // ある点へ届く光を 6 方向の「光の箱」にまとめる（麺の輪ごとに 1 回）
        cube(x, y, z, s0, out) {
            const o = this._o || (this._o = [0, 0, 0, 0]);
            out.fill(0);
            let vis = 0;
            for (let d = 0; d < 26; d++) {
                const D = DIR26[d]; this.ray(x, y, z, D, SKY26[d], s0, o);
                if (D[1] > -.3 && o[3] > vis) vis = o[3];
                for (let a = 0; a < 3; a++) {
                    const c = D[a]; if (c === 0) continue;
                    const q = (a * 2 + (c > 0 ? 0 : 1)) * 3, m = Math.abs(c);
                    out[q] += o[0] * m; out[q + 1] += o[1] * m; out[q + 2] += o[2] * m;
                }
            }
            return vis;
        }
        // 面の頂点へ届く光。戻り値は「遮るものが無いときとの比」
        at(x, y, z, nx, ny, nz, out) {
            const o = this._o || (this._o = [0, 0, 0, 0]);
            let r = 0, g = 0, b = 0, R = 0, G = 0, B = 0;
            for (let d = 0; d < 26; d++) {
                const D = DIR26[d], c = D[0] * nx + D[1] * ny + D[2] * nz;
                if (c < .05) continue;
                this.ray(x + nx * .1, y + ny * .1, z + nz * .1, D, SKY26[d], .06, o);
                r += o[0] * c; g += o[1] * c; b += o[2] * c;
                R += SKY26[d][0] * c; G += SKY26[d][1] * c; B += SKY26[d][2] * c;
            }
            out[0] = r / R; out[1] = g / G; out[2] = b / B; calm(out);
            out[3] = this.toKey(x + nx * .1, y + ny * .1, z + nz * .1, .08);
            return out;
        }
    }
    // 【対策】同じ色の麺のあいだを何度も跳ねると、奥では緑と青が 0 まで落ち、隙間がネオンの赤に光る。
    //         実物は水と油の表面反射で白い光が混ざるので、偏りを 2 割だけ戻す
    function calm(o) { const l = .30 * o[0] + .59 * o[1] + .11 * o[2]; for (let q = 0; q < 3; q++) o[q] = l + (o[q] - l) * .80; }
    // 遮るものが無いときの「光の箱」
    const CUBE0 = new Float32Array(18);
    DIR26.forEach((D, d) => { for (let a = 0; a < 3; a++) if (D[a]) { const q = (a * 2 + (D[a] > 0 ? 0 : 1)) * 3, m = Math.abs(D[a]); for (let c = 0; c < 3; c++) CUBE0[q + c] += SKY26[d][c] * m; } });
    function cubeRatio(cube, o, nx, ny, nz, out) {
        const a = nx * nx, b = ny * ny, c = nz * nz, i = nx > 0 ? 0 : 3, j = ny > 0 ? 6 : 9, k = nz > 0 ? 12 : 15;
        for (let q = 0; q < 3; q++) out[q] = (cube[o + i + q] * a + cube[o + j + q] * b + cube[o + k + q] * c) / (CUBE0[i + q] * a + CUBE0[j + q] * b + CUBE0[k + q] * c);
        calm(out); return out;
    }
    // 小さな溝の遮蔽 f を、地の色 c の照り返しぶんだけ明るく・濃くする
    function tintAO(f, c, out, k) {
        for (let q = 0; q < 3; q++) out[q] *= f / (1 - c[q] * (1 - f) * k);
        return out;
    }

    // ---- 材質への差し込み --------------------------------------------------
    // 頂点属性 gi = [環境光の比 rgb, 灯の透過率]。
    //   ・環境光の拡散に色つきの比を掛け、映り込みは見えている空の割合で弱める
    //   ・soft: ゆでた麺やソースは光を中へ通す。明暗の境をまたいで光がにじみ、
    //     影の側も地の色でほのかに明るい。影の地図（くっきりした境目）と、
    //     厚みから求めたにじみを soft の割合で混ぜる
    //   ・grain: ソースの粒。位置から直接作るので継ぎ目が無い
    class Glaze extends BABYLON.MaterialPluginBase {
        constructor(mat, o) {
            super(mat, "Glaze", 210, { GLAZE: false, GLAZE_SOFT: false, GLAZE_GRAIN: false }, true, true);
            this.o = Object.assign({ soft: 0, grain: 0, freq: 9, spot: 0, coat: .6 }, o || {});
        }
        getClassName() { return "Glaze"; }
        prepareDefines(d, scene, mesh) {
            d.GLAZE = !!mesh && mesh.isVerticesDataPresent("gi");
            d.GLAZE_SOFT = d.GLAZE && this.o.soft > 0; d.GLAZE_GRAIN = this.o.grain > 0;
        }
        getAttributes(a, scene, mesh) { if (mesh && mesh.isVerticesDataPresent("gi")) a.push("gi"); }
        getUniforms() {
            return {
                ubo: [{ name: "glazeKey", size: 4, type: "vec4" }, { name: "glazeCol", size: 4, type: "vec4" }, { name: "glazeGrain", size: 4, type: "vec4" }],
                fragment: "uniform vec4 glazeKey;uniform vec4 glazeCol;uniform vec4 glazeGrain;"
            };
        }
        bindForSubMesh(ubo) {
            const k = KEY.live === undefined ? 1 : KEY.live, o = this.o;
            ubo.updateFloat4("glazeKey", -KEY.dir[0], -KEY.dir[1], -KEY.dir[2], o.soft);
            ubo.updateFloat4("glazeCol", KEY.col[0] * KEY.E / Math.PI * k, KEY.col[1] * KEY.E / Math.PI * k, KEY.col[2] * KEY.E / Math.PI * k, 0);
            ubo.updateFloat4("glazeGrain", o.freq, o.grain, o.spot, o.coat);
        }
        getCustomCode(kind) {
            if (kind === "vertex") return {
                CUSTOM_VERTEX_DEFINITIONS: `
                    #ifdef GLAZE
                    attribute vec4 gi; varying vec4 vGi;
                    #endif`,
                CUSTOM_VERTEX_MAIN_END: `
                    #ifdef GLAZE
                    vGi = gi;
                    #endif`
            };
            return {
                CUSTOM_FRAGMENT_DEFINITIONS: `
                    #ifdef GLAZE
                    varying vec4 vGi;
                    #endif
                    #ifdef GLAZE_GRAIN
                    float gzH(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
                    float gzN(vec3 p){
                        vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
                        return mix(mix(mix(gzH(i),gzH(i+vec3(1,0,0)),f.x),mix(gzH(i+vec3(0,1,0)),gzH(i+vec3(1,1,0)),f.x),f.y),
                            mix(mix(gzH(i+vec3(0,0,1)),gzH(i+vec3(1,0,1)),f.x),mix(gzH(i+vec3(0,1,1)),gzH(i+vec3(1,1,1)),f.x),f.y),f.z);
                    }
                    float gzG(vec3 p){ return .60*gzN(p)+.40*gzN(p*2.7+5.); }
                    #endif`,
                CUSTOM_FRAGMENT_BEFORE_LIGHTS: `
                    #ifdef GLAZE_GRAIN
                    {
                        vec3 q=vPositionW*glazeGrain.x+40.; float a=gzG(q),e=.12;
                        vec3 g=(vec3(gzG(q+vec3(e,0,0)),gzG(q+vec3(0,e,0)),gzG(q+vec3(0,0,e)))-a)/e;
                        normalW=normalize(normalW-glazeGrain.y*(g-dot(g,normalW)*normalW));
                        // 照りの層にも同じ凹凸を通す。平らなままだと窓の形がくっきり映り、樹脂に見える
                        geometricNormalW=normalize(geometricNormalW-glazeGrain.y*glazeGrain.w*(g-dot(g,geometricNormalW)*geometricNormalW));
                        surfaceAlbedo*=1.+glazeGrain.z*(a*2.-1.);
                    }
                    #endif`,
                CUSTOM_FRAGMENT_BEFORE_FINALCOLORCOMPOSITION: `
                    #ifdef GLAZE
                    {
                        float av=clamp(dot(vGi.rgb,vec3(.30,.50,.20)),0.,1.);
                        #ifdef REFLECTION
                        float so=clamp(pow(NdotV+av,exp2(-12.*roughness-1.))-1.+av,0.,1.);
                        finalIrradiance*=vGi.rgb; finalRadianceScaled*=so;
                        #ifdef CLEARCOAT
                        clearcoatOut.finalClearCoatRadianceScaled*=clamp(pow(NdotV+av,.6)-1.+av,0.,1.)*(.35+.65*av);
                        #endif
                        #endif
                        #ifdef GLAZE_SOFT
                        float nl=dot(normalW,glazeKey.xyz), wr=clamp((nl+.70)/1.70,0.,1.);
                        vec3 deep=surfaceAlbedo*sqrt(surfaceAlbedo);
                        vec3 sss=mix(deep*1.18,surfaceAlbedo,clamp(nl,0.,1.))*glazeCol.rgb*wr*wr*vGi.a;
                        finalDiffuse=mix(finalDiffuse,sss,glazeKey.w);
                        #endif
                    }
                    #endif`
            };
        }
    }
    function glaze(mat, o) { if (mat._glaze) Object.assign(mat._glaze.o, o); else mat._glaze = new Glaze(mat, o); return mat; }
    // =================================================================
    // 6. Noodle : 麺の管と、麺どうしをつなぐソースの膜 ★
    // =================================================================
    // 物理の折れ線を B スプラインでなめらかな芯線に直し、管を掃引する。
    // 芯線の点は、膜・遮蔽・ソースの塊がすべて共有する（Weave）
    class Weave {
        constructor(rods, R, ds) {
            this.R = R; this.runs = [];
            const m = Math.max(1, Math.round(rods.L / ds));
            let n = 0;
            for (const s of rods.strands) n += (s.n - 1) * m + 1;
            const X = this.X = new Float32Array(n * 3), sid = this.sid = new Int32Array(n), end = this.end = new Uint8Array(n);
            this.n = n; this.ds = rods.L / m;
            let o = 0;
            rods.strands.forEach((s, k) => {
                const P = rods.P, b = s.off, q = (i, c) => P[(b + (i < 0 ? 0 : i >= s.n ? s.n - 1 : i)) * 3 + c], o0 = o;
                for (let i = 0; i < s.n; i++) for (let j = 0; j < (i === s.n - 1 ? 1 : m); j++) {
                    const t = j / m, u = 1 - t, w0 = u * u * u / 6, w3 = t * t * t / 6, w1 = 2 / 3 - t * t * (2 - t) / 2, w2 = 1 - w0 - w1 - w3;
                    for (let c = 0; c < 3; c++) X[o * 3 + c] = w0 * q(i - 1, c) + w1 * q(i, c) + w2 * q(i + 1, c) + w3 * q(i + 2, c);
                    sid[o] = k; o++;
                }
                end[o - 1] = 1;
                this.runs.push({ a: o0, b: o, tone: s.tone || 0, seed: s.seed || k });
            });
            this.index(.5);
        }
        // 芯線の短い線分を升目へ
        index(cs) {
            const { X, n, end } = this, inv = 1 / cs;
            let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
            for (let i = 0; i < n * 3; i += 3) { x0 = Math.min(x0, X[i]); x1 = Math.max(x1, X[i]); y0 = Math.min(y0, X[i + 1]); y1 = Math.max(y1, X[i + 1]); z0 = Math.min(z0, X[i + 2]); z1 = Math.max(z1, X[i + 2]); }
            const g = this.g = { x: x0 - cs * 1.5, y: y0 - cs * 1.5, z: z0 - cs * 1.5, inv, nx: Math.ceil((x1 - x0) * inv) + 4, ny: Math.ceil((y1 - y0) * inv) + 4, nz: Math.ceil((z1 - z0) * inv) + 4 };
            const N = g.nx * g.ny * g.nz, st = this.st = new Int32Array(N + 2), cell = new Int32Array(n).fill(-1), ord = this.ord = new Int32Array(n);
            for (let i = 0; i < n; i++) {
                if (end[i]) continue;
                const a = i * 3, c = cell[i] = (Math.floor(((X[a + 2] + X[a + 5]) * .5 - g.z) * inv) * g.ny + Math.floor(((X[a + 1] + X[a + 4]) * .5 - g.y) * inv)) * g.nx + Math.floor(((X[a] + X[a + 3]) * .5 - g.x) * inv);
                st[c + 2]++;
            }
            for (let c = 1; c < N + 2; c++) st[c] += st[c - 1];
            for (let i = 0; i < n; i++) if (cell[i] >= 0) ord[st[cell[i] + 1]++] = i;
            this.nb = new Float64Array(7 * 160); this.gr = new Int32Array(160); this.m = 0; this.ng = 0;
        }
        // 点の近くにある線分を集める（麺ごとに組み分け）。own の前後 skip 本は除く
        near(x, y, z, reach, own, skip) {
            const { X, g, st, ord, sid, nb, gr } = this, r2 = reach * reach;
            const cx = Math.floor((x - g.x) * g.inv), cy = Math.floor((y - g.y) * g.inv), cz = Math.floor((z - g.z) * g.inv);
            let m = 0, ng = 0; const ids = this.ids || (this.ids = new Int32Array(64));
            for (let k = Math.max(0, cz - 1); k <= Math.min(g.nz - 1, cz + 1); k++) for (let j = Math.max(0, cy - 1); j <= Math.min(g.ny - 1, cy + 1); j++) for (let i = Math.max(0, cx - 1); i <= Math.min(g.nx - 1, cx + 1); i++) {
                const c = (k * g.ny + j) * g.nx + i;
                for (let q = st[c], e = st[c + 1]; q < e; q++) {
                    const s = ord[q], a = s * 3;
                    if (own >= 0 && sid[s] === sid[own] && s - own < skip && own - s < skip) continue;
                    const dx = X[a + 3] - X[a], dy = X[a + 4] - X[a + 1], dz = X[a + 5] - X[a + 2], iv = 1 / (dx * dx + dy * dy + dz * dz);
                    const px = x - X[a], py = y - X[a + 1], pz = z - X[a + 2];
                    let t = (px * dx + py * dy + pz * dz) * iv; t = t < 0 ? 0 : t > 1 ? 1 : t;
                    const ex = px - dx * t, ey = py - dy * t, ez = pz - dz * t;
                    if (ex * ex + ey * ey + ez * ez > r2 || m >= 158) continue;
                    // 同じ麺でも離れた所どうしは別の組にする（輪になって触れ合う所）
                    const id = own >= 0 && sid[s] === sid[own] ? -1 - (s > own ? 1 : 0) : sid[s];
                    let h = 0; while (h < ng && ids[h] !== id) h++;
                    if (h === ng) { if (ng >= 62) continue; ids[ng++] = id; }
                    const w = m * 7; nb[w] = X[a]; nb[w + 1] = X[a + 1]; nb[w + 2] = X[a + 2]; nb[w + 3] = dx; nb[w + 4] = dy; nb[w + 5] = dz; nb[w + 6] = iv;
                    gr[m++] = h;
                }
            }
            this.m = m; this.ng = ng;
            return m;
        }
        // 集めた麺までの距離（組ごとの最小）。D[g] = 距離, V = そこへの向き
        dist(x, y, z, D, V) {
            const { nb, gr, m, ng } = this;
            for (let h = 0; h < ng; h++) D[h] = 1e9;
            for (let q = 0; q < m; q++) {
                const w = q * 7, px = x - nb[w], py = y - nb[w + 1], pz = z - nb[w + 2];
                let t = (px * nb[w + 3] + py * nb[w + 4] + pz * nb[w + 5]) * nb[w + 6]; t = t < 0 ? 0 : t > 1 ? 1 : t;
                const ex = px - nb[w + 3] * t, ey = py - nb[w + 4] * t, ez = pz - nb[w + 5] * t, d2 = ex * ex + ey * ey + ez * ez, h = gr[q];
                if (d2 < D[h]) { D[h] = d2; if (V) { V[h * 3] = ex; V[h * 3 + 1] = ey; V[h * 3 + 2] = ez; } }
            }
            let mn = 1e9;
            for (let h = 0; h < ng; h++) { D[h] = Math.sqrt(D[h]); if (D[h] < mn) mn = D[h]; }
            return mn;
        }
    }

    // o: { sides, fill 膜の丸み [cm], film(x,y,z) 膜の厚み, color(ctx) → リニア色, solids 具の sdf }
    // 【対策】管をそのまま並べると、麺と麺の谷が刃物で切ったように深く、乾いた針金の束に
    //         見える。実物はソースが谷に溜まって、隣の麺と 1 枚の膜でつながっている。
    //         距離の「なめらかな最小値」が 0 になる所まで管の表面を押し出すと、谷だけが
    //         丸く埋まる。隣の麺も同じ面へ押し出されるので、継ぎ目は見えない
    function buildNoodles(scene, W, glow, o) {
        const { X, R, n, runs } = W, NS = o.sides, ds = W.ds, k = o.fill, ik = 1 / k, rMax = R + o.maxFill;
        // --- 見える輪だけを作る（山の芯は誰からも見えない） ---
        const cubes = new Float32Array(n * 18), vis = new Float32Array(n), tk = new Float32Array(n), c18 = new Float32Array(18);
        for (const r of runs) {
            for (let i = r.a; i < r.b; i++) {
                if ((i - r.a) % 2 && i < r.b - 1) continue;
                const a = i * 3; vis[i] = glow.cube(X[a], X[a + 1], X[a + 2], R + .20, c18); cubes.set(c18, i * 18); tk[i] = glow.toKey(X[a], X[a + 1], X[a + 2], R + .10);
            }
            for (let i = r.a + 1; i < r.b - 1; i += 2) { for (let q = 0; q < 18; q++) cubes[i * 18 + q] = (cubes[(i - 1) * 18 + q] + cubes[(i + 1) * 18 + q]) * .5; vis[i] = Math.max(vis[i - 1], vis[i + 1]); tk[i] = (tk[i - 1] + tk[i + 1]) * .5; }
        }
        const show = new Uint8Array(n);
        let ringN = 0;
        for (const r of runs) for (let i = r.a; i < r.b; i++) { let v = 0; for (let q = Math.max(r.a, i - 2); q <= Math.min(r.b - 1, i + 2); q++) v = Math.max(v, vis[q]); if (v > (o.cull || .13)) { show[i] = 1; ringN++; } }
        const cap = runs.length * 2 * (NS * 2 + 3), nV = (ringN) * (NS + 1) + cap, P = new Float32Array(nV * 3), N = new Float32Array(nV * 3), U = new Float32Array(nV * 2), C = new Float32Array(nV * 4), G = new Float32Array(nV * 4);
        const I = new Uint32Array((ringN * NS * 2 + runs.length * 2 * NS * 3) * 3);
        const D = new Float64Array(64), V = new Float64Array(192), D2 = new Float64Array(64), cs = [], sn = [], out = [0, 0, 0], col = [0, 0, 0];
        for (let j = 0; j <= NS; j++) { cs.push(Math.cos(j / NS * TAU)); sn.push(Math.sin(j / NS * TAU)); }
        let v = 0, t = 0;
        const ctx = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, run: null, arc: 0, fill: 0, ao: 1, deep: 0 };
        const near = o.near, sg = [0, 0, 0], core = lin3([.975, .845, .530]);
        for (const run of runs) {
            // 回転最小フレーム（二重反射）
            let ux = 0, uy = 0, uz = 0, ptx = 0, pty = 0, ptz = 0, prev = -1;
            const nr = run.b - run.a, seedU = (run.seed % 97) / 97 * 7;
            const T = (i) => { const a = Math.max(run.a, i - 1) * 3, b = Math.min(run.b - 1, i + 1) * 3; let x = X[b] - X[a], y = X[b + 1] - X[a + 1], z = X[b + 2] - X[a + 2]; const l = Math.sqrt(x * x + y * y + z * z) || 1; out[0] = x / l; out[1] = y / l; out[2] = z / l; };
            for (let i = run.a; i < run.b; i++) {
                T(i); const tx = out[0], ty = out[1], tz = out[2], a = i * 3, cx = X[a], cy = X[a + 1], cz = X[a + 2];
                if (i === run.a) {
                    if (Math.abs(ty) < .9) { ux = -tz; uy = 0; uz = tx; } else { ux = 1; uy = 0; uz = 0; const d = ux * tx; ux -= d * tx; uy -= d * ty; uz -= d * tz; }
                    const l = Math.hypot(ux, uy, uz); ux /= l; uy /= l; uz /= l;
                } else {
                    const x = cx - X[a - 3], y = cy - X[a - 2], z = cz - X[a - 1], c1 = x * x + y * y + z * z || 1e-9, d1 = 2 * (x * ux + y * uy + z * uz) / c1, e1 = 2 * (x * ptx + y * pty + z * ptz) / c1;
                    const rx = ux - d1 * x, ry = uy - d1 * y, rz = uz - d1 * z, qx = ptx - e1 * x, qy = pty - e1 * y, qz = ptz - e1 * z;
                    const wx = tx - qx, wy = ty - qy, wz = tz - qz, c2 = wx * wx + wy * wy + wz * wz, d2 = c2 > 1e-12 ? 2 * (wx * rx + wy * ry + wz * rz) / c2 : 0;
                    ux = rx - d2 * wx; uy = ry - d2 * wy; uz = rz - d2 * wz;
                    const l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l;
                }
                ptx = tx; pty = ty; ptz = tz;
                if (!show[i]) { prev = -1; continue; }
                const wx = ty * uz - tz * uy, wy = tz * ux - tx * uz, wz = tx * uy - ty * ux;
                const m = W.near(cx, cy, cz, 2 * R + o.maxFill + .20, i, Math.ceil(4 * R / ds)), ng = W.ng;
                const arc = (i - run.a) * ds, e0 = Math.min(i - run.a, run.b - 1 - i) * ds, fat = 1 + .035 * (n1(arc * .8 + 5, run.seed) - .5) * 2;
                const r0 = R * fat, base = v;
                for (let j = 0; j <= NS; j++) {
                    let nx = ux * cs[j] + wx * sn[j], ny = uy * cs[j] + wy * sn[j], nz = uz * cs[j] + wz * sn[j];
                    let rr = r0, gx = nx, gy = ny, gz = nz, sum = 0, ao = 1, fill = 0;
                    const film = o.film ? o.film(cx + nx * r0, cy + ny * r0, cz + nz * r0) : 0;
                    if (m) {
                        rr += film;
                        for (let it = 0; it < 5; it++) {
                            W.dist(cx + nx * rr, cy + ny * rr, cz + nz * rr, D, V);
                            const w0 = Math.exp(-(rr - r0 - film) * ik); sum = 0;
                            for (let h = 0; h < ng; h++) if (D[h] < R + film + 4.5 * k) sum += Math.exp(-(D[h] - R - film) * ik);
                            const F = -k * Math.log(w0 + sum);
                            if (F > -.0015 || rr >= rMax) break;
                            rr = Math.min(rMax, rr - F);
                        }
                        if (sum > .01) {
                            const w0 = Math.exp(-(rr - r0 - film) * ik); gx = nx * w0; gy = ny * w0; gz = nz * w0;
                            for (let h = 0; h < ng; h++) { const w = Math.exp(-(D[h] - R - film) * ik) / (D[h] || 1); if (D[h] < R + film + 4.5 * k) { gx += V[h * 3] * w; gy += V[h * 3 + 1] * w; gz += V[h * 3 + 2] * w; } }
                            const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
                            fill = clamp((rr - r0 - film) / (k * 1.6), 0, 1);
                        }
                        // 溝と、すぐ上にかぶさる麺の遮蔽
                        const px = cx + nx * rr, py = cy + ny * rr, pz = cz + nz * rr;
                        const a1 = clamp((W.dist(px + gx * .09, py + gy * .09, pz + gz * .09, D2, null) - R - film) / .09, 0, 1);
                        const a2 = clamp((W.dist(px + gx * .21, py + gy * .21, pz + gz * .21, D2, null) - R - film) / .21, 0, 1);
                        ao = (1 - .30 * (1 - a1)) * (1 - .46 * (1 - a2));
                    } else rr += film;
                    const px = cx + nx * rr, py = cy + ny * rr, pz = cz + nz * rr;
                    const sl = near && near(px, py, pz);
                    if (sl) for (const s of sl) ao *= .45 + .55 * smooth(0, .42, s.sdf(px + gx * .1, py + gy * .1, pz + gz * .1, sg));
                    const p3 = v * 3, p4 = v * 4;
                    P[p3] = px; P[p3 + 1] = py; P[p3 + 2] = pz; N[p3] = gx; N[p3 + 1] = gy; N[p3 + 2] = gz;
                    U[v * 2] = arc / 2.4 + seedU; U[v * 2 + 1] = j / NS;
                    ctx.x = px; ctx.y = py; ctx.z = pz; ctx.nx = gx; ctx.ny = gy; ctx.nz = gz; ctx.run = run; ctx.arc = arc; ctx.fill = fill; ctx.ao = ao; ctx.end = e0;
                    o.color(ctx, col);
                    cubeRatio(cubes, i * 18, gx, gy, gz, out); tintAO(ao, col, out, .82);
                    C[p4] = col[0]; C[p4 + 1] = col[1]; C[p4 + 2] = col[2]; C[p4 + 3] = 1;
                    G[p4] = out[0]; G[p4 + 1] = out[1]; G[p4 + 2] = out[2]; G[p4 + 3] = tk[i] * (.35 + .65 * ao);
                    v++;
                }
                if (prev >= 0) for (let j = 0; j < NS; j++) { const p = prev + j, q = base + j; I[t++] = p; I[t++] = p + 1; I[t++] = q; I[t++] = q; I[t++] = p + 1; I[t++] = q + 1; }
                prev = base;
                // 切り口: 角を少し丸めた平らな面
                if (i === run.a || i === run.b - 1) {
                    // 【対策】側面の色と光をそのまま写すと、下側だけ暗い輪になり、穴の開いたストローに見える
                    const sgn = i === run.a ? -1 : 1, b1 = v, cc = [0, 0, 0], cg = [0, 0, 0]; cubeRatio(cubes, i * 18, tx * sgn, ty * sgn, tz * sgn, cg);
                    for (let j = 0; j < NS; j++) for (let q = 0; q < 3; q++) cc[q] += C[(base + j) * 4 + q] / NS;
                    for (let q = 0; q < 3; q++) cc[q] = mix(cc[q], core[q], .55);
                    const face = (w, k) => { for (let q = 0; q < 3; q++) { C[w + q] = mix(C[w + q], cc[q], k); G[w + q] = mix(G[w + q], cg[q], k); } G[w + 3] = mix(G[w + 3], tk[i], k); };
                    for (const [f, h, tilt, kc] of [[.93, .022, .62, .35], [.80, .034, .97, .90]]) for (let j = 0; j < NS; j++) {
                        const s = (base + j) * 3, d = v * 3, w = v * 4;
                        P[d] = cx + (P[s] - cx) * f + tx * sgn * h; P[d + 1] = cy + (P[s + 1] - cy) * f + ty * sgn * h; P[d + 2] = cz + (P[s + 2] - cz) * f + tz * sgn * h;
                        const x = mix(N[s], tx * sgn, tilt), y = mix(N[s + 1], ty * sgn, tilt), z = mix(N[s + 2], tz * sgn, tilt), l = Math.hypot(x, y, z) || 1;
                        N[d] = x / l; N[d + 1] = y / l; N[d + 2] = z / l; U[v * 2] = seedU; U[v * 2 + 1] = j / NS;
                        for (let q = 0; q < 4; q++) { C[w + q] = C[(base + j) * 4 + q]; G[w + q] = G[(base + j) * 4 + q]; } face(w, kc);
                        v++;
                    }
                    { const d = v * 3, w = v * 4; P[d] = cx + tx * sgn * .036; P[d + 1] = cy + ty * sgn * .036; P[d + 2] = cz + tz * sgn * .036; N[d] = tx * sgn; N[d + 1] = ty * sgn; N[d + 2] = tz * sgn; U[v * 2] = seedU; for (let q = 0; q < 4; q++) { C[w + q] = C[base * 4 + q]; G[w + q] = G[base * 4 + q]; } face(w, 1); v++; }
                    for (let j = 0; j < NS; j++) {
                        const j1 = (j + 1) % NS, q = [base + j, base + j + 1, b1 + j, b1 + j1, b1 + NS + j, b1 + NS + j1, v - 1];
                        const f = sgn > 0 ? [0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6] : [0, 2, 1, 2, 3, 1, 2, 4, 3, 4, 5, 3, 4, 6, 5];
                        for (const w of f) I[t++] = q[w];
                    }
                }
            }
        }
        const idx = I.subarray(0, t), pos = P.subarray(0, v * 3), nor = N.subarray(0, v * 3);
        orientOnce(pos, idx, nor);
        const mesh = makeMesh("noodles", pos, idx, nor, U.subarray(0, v * 2), C.subarray(0, v * 4), scene, G.subarray(0, v * 4));
        mesh.rings = ringN; mesh.ringsAll = n;
        return mesh;
    }
    // =================================================================
    // 7. Blob : 溶け合う形（ソースの塊）を距離の場から起こす ★
    // =================================================================
    // 升目に「表面までの距離」を書き込み、0 になる面を Surface Nets で拾う。
    // 【対策】ソースを高さ場の膜で作ると、麺の上に掛けた赤い布になる。実物のソースは
    //         麺に絡んで、麺の太さをひとまわり太らせながら隣とつながり、谷に溜まり、
    //         果肉の塊をのせている。麺の芯線そのものから距離の場を作れば、ソースの下に
    //         麺の形が自然に透けて残る
    class Blob {
        constructor(x0, y0, z0, x1, y1, z1, h, k) {
            Object.assign(this, { x0, y0, z0, h, k, nx: Math.ceil((x1 - x0) / h) + 1, ny: Math.ceil((y1 - y0) / h) + 1, nz: Math.ceil((z1 - z0) / h) + 1 });
            this.E = new Float32Array(this.nx * this.ny * this.nz);      // Σ exp(-(d - r) / k)
        }
        // 太さ r の線分。g = 重み（長さ方向に足し合わせて 1 本ぶんになるように）
        line(ax, ay, az, bx, by, bz, r, g) {
            const { x0, y0, z0, h, k, nx, ny, nz, E } = this, R = r + 4.2 * k, ik = 1 / k;
            const dx = bx - ax, dy = by - ay, dz = bz - az, iv = 1 / (dx * dx + dy * dy + dz * dz || 1e-9);
            const i0 = Math.max(0, Math.ceil((Math.min(ax, bx) - R - x0) / h)), i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx) + R - x0) / h));
            const j0 = Math.max(0, Math.ceil((Math.min(ay, by) - R - y0) / h)), j1 = Math.min(ny - 1, Math.floor((Math.max(ay, by) + R - y0) / h));
            const l0 = Math.max(0, Math.ceil((Math.min(az, bz) - R - z0) / h)), l1 = Math.min(nz - 1, Math.floor((Math.max(az, bz) + R - z0) / h));
            for (let l = l0; l <= l1; l++) for (let j = j0; j <= j1; j++) {
                const pz = z0 + l * h - az, py = y0 + j * h - ay, row = (l * ny + j) * nx;
                for (let i = i0; i <= i1; i++) {
                    const p = x0 + i * h - ax; let t = (p * dx + py * dy + pz * dz) * iv; t = t < 0 ? 0 : t > 1 ? 1 : t;
                    const ex = p - dx * t, ey = py - dy * t, ez = pz - dz * t, d2 = ex * ex + ey * ey + ez * ez;
                    if (d2 < R * R) E[row + i] += g * Math.exp((r - Math.sqrt(d2)) * ik);
                }
            }
        }
        // 高さ H(x, z) を上面とする、厚み T(x, z) の層（麺の上に掛かったソースの毛布）
        sheet(H, T) {
            const { x0, y0, z0, h, k, nx, ny, nz, E } = this, A = new Float32Array(nx * nz);
            for (let l = 0; l < nz; l++) for (let i = 0; i < nx; i++) A[l * nx + i] = H(x0 + i * h, z0 + l * h);
            for (let l = 1; l < nz - 1; l++) for (let i = 1; i < nx - 1; i++) {
                const q = l * nx + i, a = A[q], t = T(x0 + i * h, z0 + l * h); if (a < y0 - 1 || t < .02) continue;
                const c = 1 / Math.sqrt(1 + ((A[q + 1] - A[q - 1]) ** 2 + (A[q + nx] - A[q - nx]) ** 2) / (4 * h * h)), m = 4 * k / c;
                for (let j = Math.max(0, Math.ceil((a - t - m - y0) / h)), e = Math.min(ny - 1, Math.floor((a + m - y0) / h)); j <= e; j++) { const y = y0 + j * h; E[(l * ny + j) * nx + i] += Math.exp(-Math.max(Math.max(y - a, a - t - y) * c, -8 * k) / k); }
            }
        }
        // 任意の形。box = 中心と半径, f(x, y, z) → 符号付き距離
        shape(c, rad, f) {
            const { x0, y0, z0, h, k, nx, ny, nz, E } = this, R = rad + 3 * k;
            for (let l = Math.max(0, Math.ceil((c[2] - R - z0) / h)); l <= Math.min(nz - 1, (c[2] + R - z0) / h); l++)
                for (let j = Math.max(0, Math.ceil((c[1] - R - y0) / h)); j <= Math.min(ny - 1, (c[1] + R - y0) / h); j++)
                    for (let i = Math.max(0, Math.ceil((c[0] - R - x0) / h)); i <= Math.min(nx - 1, (c[0] + R - x0) / h); i++) {
                        const d = f(x0 + i * h, y0 + j * h, z0 + l * h);
                        if (d < 4 * k) E[(l * ny + j) * nx + i] += Math.exp(-Math.max(d, -8 * k) / k);
                    }
        }
        // 距離に直す。cut(x, y, z, d) で後から削れる
        field(cut, all) {
            const { x0, y0, z0, h, k, nx, ny, nz, E } = this, F = this.F = new Float32Array(E.length);
            for (let l = 0, p = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++, p++) {
                let d = E[p] > 0 ? -k * Math.log(E[p]) : 4 * k; if (d > 4 * k) d = 4 * k;
                if (cut && (all ? y0 + j * h < 2.2 || d < 3 * k : d < 3 * k)) d = cut(x0 + i * h, y0 + j * h, z0 + l * h, d);
                F[p] = i && j && l && i < nx - 1 && j < ny - 1 && l < nz - 1 ? d : 4 * k;
            }
            return this;
        }
        grad(x, y, z, o) {
            const { x0, y0, z0, h, nx, ny, nz, F } = this;
            const s = (a, b, c) => {
                const u = clamp((a - x0) / h, 0, nx - 1.001), v = clamp((b - y0) / h, 0, ny - 1.001), w = clamp((c - z0) / h, 0, nz - 1.001), i = u | 0, j = v | 0, l = w | 0, f = u - i, g = v - j, e = w - l, p = (l * ny + j) * nx + i, L = nx * ny;
                return ((F[p] * (1 - f) + F[p + 1] * f) * (1 - g) + (F[p + nx] * (1 - f) + F[p + nx + 1] * f) * g) * (1 - e) + ((F[p + L] * (1 - f) + F[p + L + 1] * f) * (1 - g) + (F[p + L + nx] * (1 - f) + F[p + L + nx + 1] * f) * g) * e;
            };
            const d = h * .8; o[0] = s(x + d, y, z) - s(x - d, y, z); o[1] = s(x, y + d, z) - s(x, y - d, z); o[2] = s(x, y, z + d) - s(x, y, z - d);
            const l = Math.hypot(o[0], o[1], o[2]) || 1; o[0] /= l; o[1] /= l; o[2] /= l; return o;
        }
        // Surface Nets。境をまたぐ升目ごとに 1 点、辺ごとに 1 枚の四角
        nets() {
            const { x0, y0, z0, h, nx, ny, nz, F } = this, id = new Int32Array(F.length).fill(-1), P = [], I = [], L = nx * ny;
            const C = [0, 1, nx, nx + 1, L, L + 1, L + nx, L + nx + 1], EG = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
            for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
                const p = (l * ny + j) * nx + i; let m = 0;
                for (let q = 0; q < 8; q++) if (F[p + C[q]] < 0) m |= 1 << q;
                if (m === 0 || m === 255) continue;
                let x = 0, y = 0, z = 0, n = 0;
                for (let e = 0; e < 12; e++) {
                    const a = EG[e][0], b = EG[e][1]; if (((m >> a) & 1) === ((m >> b) & 1)) continue;
                    const fa = F[p + C[a]], t = fa / (fa - F[p + C[b]]);
                    x += mix(a & 1, b & 1, t); y += mix((a >> 1) & 1, (b >> 1) & 1, t); z += mix(a >> 2, b >> 2, t); n++;
                }
                id[p] = P.length / 3; P.push(x0 + (i + x / n) * h, y0 + (j + y / n) * h, z0 + (l + z / n) * h);
            }
            for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
                const p = (l * ny + j) * nx + i, s = F[p] < 0;
                if (s !== (F[p + 1] < 0)) { const a = id[p], b = id[p - nx], c = id[p - nx - L], d = id[p - L]; if (a >= 0 && b >= 0 && c >= 0 && d >= 0) I.push(a, b, c, a, c, d); }
                if (s !== (F[p + nx] < 0)) { const a = id[p], b = id[p - 1], c = id[p - 1 - L], d = id[p - L]; if (a >= 0 && b >= 0 && c >= 0 && d >= 0) I.push(a, b, c, a, c, d); }
                if (s !== (F[p + L] < 0)) { const a = id[p], b = id[p - 1], c = id[p - 1 - nx], d = id[p - nx]; if (a >= 0 && b >= 0 && c >= 0 && d >= 0) I.push(a, b, c, a, c, d); }
            }
            return { P: Float32Array.from(P), I: Uint32Array.from(I) };
        }
    }
    // =================================================================
    // 7b. Roof : 盛りの上面の高さ。具を載せる・粉を振る・ソースを溜めるのに使う
    // =================================================================
    class Roof {
        constructor(W) {
            const n = this.n = 200, h = this.h = .12, H = this.H = new Float32Array(n * n).fill(-1), R = W.R, m = Math.ceil(R / h);
            for (let i = 0; i < W.n; i++) this.dab(W.X[i * 3], W.X[i * 3 + 1], W.X[i * 3 + 2], R, m);
            this.soften();
        }
        dab(x, y, z, R, m) {
            const { n, h, H } = this, ci = Math.round(x / h) + n / 2, ck = Math.round(z / h) + n / 2;
            for (let k = ck - m; k <= ck + m; k++) for (let i = ci - m; i <= ci + m; i++) {
                if (i < 0 || k < 0 || i >= n || k >= n) continue;
                const dx = (i - n / 2) * h - x, dz = (k - n / 2) * h - z, d = R * R - dx * dx - dz * dz;
                if (d > 0) { const v = y + Math.sqrt(d); if (v > H[k * n + i]) H[k * n + i] = v; }
            }
        }
        // 具の上面を足す（次に載せる具は、その上に乗る）
        put(p) { const { n, h, H } = this, i = Math.round(p[0] / h) + n / 2, k = Math.round(p[2] / h) + n / 2; if (i > 0 && k > 0 && i < n - 1 && k < n - 1) for (const q of [0, 1, n, n + 1]) if (p[1] > H[k * n + i + q]) H[k * n + i + q] = p[1]; }
        // 上側だけをなでた、なめらかな面（.5cm 四方の最高点 → ぼかし）
        soften() {
            const { n, h, H } = this; let A = new Float32Array(n * n), B = new Float32Array(n * n);
            for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { const p = k * n + i; if (H[p] < 0) H[p] = floorAt((i - n / 2) * h, (k - n / 2) * h); }
            const pass = (S, D, st, f) => { for (let k = 2; k < n - 2; k++) for (let i = 2; i < n - 2; i++) { const p = k * n + i; D[p] = f(S[p - 2 * st], S[p - st], S[p], S[p + st], S[p + 2 * st]); } };
            const mx = (a, b, c, d, e) => Math.max(a, b, c, d, e), av = (a, b, c, d, e) => (a + 2 * b + 2 * c + 2 * d + e) / 8;
            A.set(H); B.set(H); pass(H, B, 1, mx); pass(B, A, n, mx);
            for (let q = 0; q < 3; q++) { pass(A, B, 1, av); pass(B, A, n, av); }
            this.S = A;
        }
        // もっと大きくならした面（山と谷の平均）
        wide(q) {
            const { n } = this; let A = this.S.slice(), B = A.slice();
            const av = (S, D, st) => { for (let k = 4; k < n - 4; k++) for (let i = 4; i < n - 4; i++) { const p = k * n + i; D[p] = (S[p - 4 * st] + S[p - 3 * st] + S[p - 2 * st] + S[p - st] + S[p] + S[p + st] + S[p + 2 * st] + S[p + 3 * st] + S[p + 4 * st]) / 9; } };
            for (let i = 0; i < q; i++) { av(A, B, 1); av(B, A, n); }
            return A;
        }
        look(F, x, z) {
            const { n, h } = this, u = clamp(x / h + n / 2, 2, n - 3.01), v = clamp(z / h + n / 2, 2, n - 3.01), i = u | 0, k = v | 0, f = u - i, g = v - k, p = k * n + i;
            return (F[p] * (1 - f) + F[p + 1] * f) * (1 - g) + (F[p + n] * (1 - f) + F[p + n + 1] * f) * g;
        }
        top(x, z) { return this.look(this.H, x, z); }
        // 皿の上にどれだけ盛り上がっているか。【対策】離れた点の高さと「ここ」の皿の高さを
        // 比べると、皿の壁の傾きだけで「盛りがある」と誤り、壁に沿って汚れの輪ができた
        over(x, z) { return Math.hypot(x / PLATE.sx, z / PLATE.sz) > PLATE.R - .7 ? 0 : this.look(this.H, x, z) - floorAt(x, z); }
        soft(x, z) { return this.look(this.S, x, z); }
        slope(x, z) { const e = .35; return vnorm([(this.soft(x - e, z) - this.soft(x + e, z)) / (2 * e), 1, (this.soft(x, z - e) - this.soft(x, z + e)) / (2 * e)]); }
    }
    // 具の際に落ちる細い影（近くの麺までの距離から）
    function noodleShade(W, x, y, z, nx, ny, nz, D) {
        const m = W.near(x, y, z, W.R + .30, -1, 0); if (!m) return 1;
        const a = clamp((W.dist(x + nx * .08, y + ny * .08, z + nz * .08, D, null) - W.R) / .08, 0, 1), b = clamp((W.dist(x + nx * .22, y + ny * .22, z + nz * .22, D, null) - W.R) / .22, 0, 1);
        return (1 - .30 * (1 - a)) * (1 - .45 * (1 - b));
    }
    // =================================================================
    // 7c. Sauce : 麺に絡み、谷に溜まるソース ★
    // =================================================================
    // o.box  … 作る範囲 [x0, y0, z0, x1, y1, z1]
    // o.coat … (x, y, z) → 麺の表面からの厚み [cm]。負なら何も付かない
    // o.lumps… 果肉などの塊 [{ c, r, sq 上下のつぶれ, s 種 }]。角切りは { c, r, box: true, sd 距離, tone 色 }
    // o.cap  … (x, z) → 麺の上に厚く掛かった層の上面の高さ（-9 なら無し）
    // o.near … (x, y, z) → 近くの具の一覧。具の中へは入り込ませない
    // o.color… (x, y, z, n, 厚み) → リニア色
    // 【対策】厚みを一定にすると「赤いゴムで包んだ麺」になる。上を向いた面と谷には厚く、
    //         横腹は薄く、端では麺の表面より下へ潜らせて自然に消す
    function buildSauce(scene, W, glow, o) {
        const b = o.box, k = o.k, R = W.R, X = W.X, B = new Blob(b[0], b[1], b[2], b[3], b[4], b[5], o.h, k), g = Math.min(1, W.ds / Math.sqrt(TAU * k * (R + .08)));
        let used = 0;
        for (const r of W.runs) for (let i = r.a; i < r.b - 1; i++) {
            const a = i * 3, x = X[a], y = X[a + 1], z = X[a + 2];
            if (x < b[0] - .4 || x > b[3] + .4 || z < b[2] - .4 || z > b[5] + .4 || y < b[1] - .4 || y > b[4] + .4) continue;
            const t = o.coat(x, y, z); if (t < -.045) continue;
            // 重みを少し上へずらす = 上の面に厚く残る
            const up = Math.max(0, t) * .35;
            B.line(x, y + up, z, X[a + 3], X[a + 4] + up, X[a + 5], R + t, g); used++;
        }
        for (const l of o.lumps || []) {
            const c = l.c, q = l.sq || 1, rr = l.r; if (l.box) { B.shape(c, rr, l.sd); continue; }
            B.shape(c, rr * 1.35, (x, y, z) => {
                const dx = x - c[0], dy = (y - c[1]) / q, dz = z - c[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
                return d - rr * (.80 + .55 * (n3(dx / d * 1.5 + l.s, dy / d * 1.5, dz / d * 1.5, l.s) - .5) + .30 * n3(x * 3.2, y * 3.2, z * 3.2, 41));
            });
        }
        if (o.cap) B.sheet(o.cap, o.slab);
        // 皿に広がった溜まり（o.pool = その場所での深さ）を、麺に付いたソースと溶け合わせる
        const kp = k * 1.4, g3 = [0, 0, 0];
        B.field((x, y, z, d) => {
            const f = floorAt(x, z);
            if (o.pool) { const q = o.pool(x, z); if (q > -.25) { const e = y - f - q, h = Math.max(kp - Math.abs(d - e), 0) / kp; d = Math.min(d, e) - h * h * kp * .25; } }
            // 【対策】麺の芯から作る場は具を知らない。具の下を通る麺のソースが、具の上面から
            //         破れた紙のように突き出る。具の中では面を奥へ引っ込める
            if (o.near && d < .16) { const L = o.near(x, y, z); if (L) for (const t of L) { const s = t.sdf(x, y, z, g3); if (s < .07) d += (.07 - s) * 2; } }
            return Math.max(d, f + .015 - y);
        }, !!o.pool);
        const m = B.nets(), P = m.P, n = P.length / 3; if (!n) return null;
        const N = new Float32Array(n * 3), C = new Float32Array(n * 4), U = new Float32Array(n * 2), G = new Float32Array(n * 4), q = [0, 0, 0], e = [0, 0, 0, 0], D = new Float64Array(64);
        for (let i = 0; i < n; i++) {
            const a = i * 3; B.grad(P[a], P[a + 1], P[a + 2], q);
            // 煮詰めたソースの細かい凹凸（つぶれた果肉の粒）
            if (o.rough) { const f = o.rough * (fbm3(P[a] * 5.5, P[a + 1] * 5.5, P[a + 2] * 5.5, 61, 2) - .5); P[a] += q[0] * f; P[a + 1] += q[1] * f; P[a + 2] += q[2] * f; }
            N[a] = q[0]; N[a + 1] = q[1]; N[a + 2] = q[2];
        }
        if (o.rough) {
            // 凹凸を足したぶん、法線は面の向きから作り直す
            N.fill(0); const I = m.I;
            for (let t = 0; t < I.length; t += 3) {
                const a = I[t] * 3, c = I[t + 1] * 3, d = I[t + 2] * 3, ux = P[c] - P[a], uy = P[c + 1] - P[a + 1], uz = P[c + 2] - P[a + 2], vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2];
                let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; B.grad(P[a], P[a + 1], P[a + 2], q); if (x * q[0] + y * q[1] + z * q[2] < 0) { x = -x; y = -y; z = -z; }
                for (const p of [a, c, d]) { N[p] += x; N[p + 1] += y; N[p + 2] += z; }
            }
            for (let i = 0; i < n; i++) { const a = i * 3, l = Math.hypot(N[a], N[a + 1], N[a + 2]) || 1; N[a] /= l; N[a + 1] /= l; N[a + 2] /= l; }
        }
        for (let i = 0; i < n; i++) {
            const a = i * 3, x = P[a], y = P[a + 1], z = P[a + 2], nn = [N[a], N[a + 1], N[a + 2]];
            const thick = W.near(x, y, z, R + .34, -1, 0) ? Math.max(0, W.dist(x, y, z, D, null) - R) : .34, c = o.color(x, y, z, nn, thick);
            C[i * 4] = c[0]; C[i * 4 + 1] = c[1]; C[i * 4 + 2] = c[2]; C[i * 4 + 3] = 1;
            U[i * 2] = x * .30 + y * .13; U[i * 2 + 1] = z * .30 + y * .17;
            glow.at(x, y, z, nn[0], nn[1], nn[2], e);
            // 自分の塊が作る谷
            const h1 = .12, f0 = clamp((sampleF(B, x + nn[0] * h1, y + nn[1] * h1, z + nn[2] * h1)) / h1, 0, 1), h3 = .30, f1 = clamp((sampleF(B, x + nn[0] * h3, y + nn[1] * h3, z + nn[2] * h3)) / Math.min(h3, 3.5 * k), 0, 1), ao = (1 - .32 * (1 - f0)) * (1 - .40 * (1 - f1));
            tintAO(ao, c, e, o.bleed === undefined ? .85 : o.bleed); G[i * 4] = e[0]; G[i * 4 + 1] = e[1]; G[i * 4 + 2] = e[2]; G[i * 4 + 3] = e[3] * (.4 + .6 * ao);
        }
        orient(P, m.I, N);
        const mesh = makeMesh(o.name || "sauce", P, m.I, N, U, C, scene, G); mesh.blob = B;
        return mesh;
    }
    function sampleF(B, x, y, z) {
        const { x0, y0, z0, h, nx, ny, nz, F } = B, u = clamp((x - x0) / h, 0, nx - 1.001), v = clamp((y - y0) / h, 0, ny - 1.001), w = clamp((z - z0) / h, 0, nz - 1.001), i = u | 0, j = v | 0, l = w | 0, f = u - i, g = v - j, e = w - l, p = (l * ny + j) * nx + i, L = nx * ny;
        return ((F[p] * (1 - f) + F[p + 1] * f) * (1 - g) + (F[p + nx] * (1 - f) + F[p + nx + 1] * f) * g) * (1 - e) + ((F[p + L] * (1 - f) + F[p + L + 1] * f) * (1 - g) + (F[p + L + nx] * (1 - f) + F[p + L + nx + 1] * f) * g) * e;
    }
    // 振りかける物（パセリ・粉チーズ・黒胡椒）。1 粒 = 反った三角や割れた塊
    // o: { n, size: [小, 大], kind: "leaf" | "crack" | "curl", col: [色...], at(rng) → [x, z], top(x, z) }
    function sprinkle(scene, name, glow, o, seed) {
        const rng = new Rng(seed), g = new Geo(), cols = o.col.map(lin3);
        for (let i = 0; i < o.n; i++) {
            const [x, z] = o.at(rng), y = o.top(x, z); if (y === null) continue;
            const s = rng.range(o.size[0], o.size[1]), e = .10, nn = vnorm([(o.top(x - e, z) - o.top(x + e, z)) / (2 * e), 1.2, (o.top(x, z - e) - o.top(x, z + e)) / (2 * e)]), B = basis(vnorm(vadd(nn, [rng.gauss(0, o.tilt), rng.gauss(0, o.tilt), rng.gauss(0, o.tilt)])), [Math.cos(rng.range(0, TAU)), 0, Math.sin(rng.range(0, TAU))]);
            const c0 = vmul(rng.pick(cols), rng.range(.75, 1.2)), p0 = [x, y + s * (o.kind === "leaf" ? .10 : .30), z], W = (a, b, c) => [0, 1, 2].map((k) => p0[k] + (B.X[k] * a + B.Y[k] * b + B.Z[k] * c) * s), D = (a, b, c) => [0, 1, 2].map((k) => B.X[k] * a + B.Y[k] * b + B.Z[k] * c);
            if (o.kind === "crack") {
                // 砕けた胡椒: 角張った多面体。面ごとに法線を分けて稜を立てる
                const v = []; for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + rng.range(-.4, .4), r = rng.range(.55, 1); v.push([Math.cos(a) * r, rng.range(-.35, .35), Math.sin(a) * r * rng.range(.6, 1)]); }
                const T = [rng.range(-.2, .2), rng.range(.4, .8), rng.range(-.2, .2)], Bt = [0, -.6, 0];
                for (let k = 0; k < 6; k++) for (const tip of [T, Bt]) { const a = v[k], b = v[(k + 1) % 6], n = vcross(vsub(b, a), vsub(tip, a)), m = vadd(vadd(a, b), tip), q = vdot(n, m) < 0 ? vmul(n, -1) : n, N = D(q[0], q[1], q[2]), t = tip === T ? c0 : vmul(c0, .7); g.t(g.v(W(...a), N, 0, 0, t), g.v(W(...b), N, 0, 0, t), g.v(W(...tip), N, 0, 0, t)); }
            } else if (o.kind === "bit") {
                // みじん切りの玉ねぎ・脂の粒: 角の取れた不ぞろいな粒
                const a = rng.range(.7, 1.25), b = rng.range(.45, .8), c = rng.range(.6, 1.1), r0 = g.nv, sd = rng.int(9999);
                for (let v = 0; v <= 6; v++) for (let u = 0; u <= 10; u++) { const f = v / 6 * Math.PI, q = u / 10 * TAU, sx = Math.sin(f) * Math.cos(q), sy = Math.cos(f), sz = Math.sin(f) * Math.sin(q), P4 = (k) => Math.sign(k) * Math.pow(Math.abs(k), .72), w = 1 + .22 * (n3(sx * 2 + 5, sy * 2, sz * 2, sd) - .5); g.v(W(P4(sx) * a * w, P4(sy) * b * w, P4(sz) * c * w), D(sx / a, sy / b, sz / c), 0, 0, c0); }
                g.grid(r0, 10, 6);
            } else {
                // 葉や削ったチーズ: 反りのある薄片（表と裏の 2 枚）
                const L = o.kind === "curl" ? rng.range(1.6, 3.2) : rng.range(.9, 1.6), w = o.kind === "curl" ? .26 : rng.range(.45, .8), cu = rng.range(-.5, .5) * (o.kind === "curl" ? 1.6 : 1), K = o.kind === "curl" ? 5 : 3, up = [], dn = [];
                for (let k = 0; k <= K; k++) { const t = k / K * 2 - 1, hw = w * (o.kind === "curl" ? .8 : Math.sqrt(Math.max(.03, 1 - t * t * .95))) * rng.range(.75, 1.15), a = t * L * .5; for (const q of [-1, 1]) { const p = [a, cu * t * t * .5 + .12 * Math.abs(q), q * hw * .5 + .12 * Math.sin(t * 2 + i)], nr = D(-cu * t, 1, -.25 * q); up.push(g.v(W(...p), nr, 0, 0, c0)); dn.push(g.v(W(p[0], p[1] - .05, p[2]), vmul(nr, -1), 0, 0, vmul(c0, .8))); } }
                for (let k = 0; k < K; k++) { const a = k * 2; g.q(up[a], up[a + 1], up[a + 3], up[a + 2]); g.q(dn[a], dn[a + 1], dn[a + 3], dn[a + 2]); }
            }
        }
        return g.nv ? g.mesh(name, scene, glow) : null;
    }
    // =================================================================
    // 8. Props : クロス / 板の卓 / フォーク
    // =================================================================
    // 皿の下と縁の際に落ちる暗がり。皿の断面へ光線を飛ばして 1 度だけ求める
    function plateShade() {
        const foot = PLATE.wellR * .86, tab = [];
        for (let i = 0; i <= 80; i++) {
            const r = i * .35; let s = 0, w = 0;
            for (let e = 0; e < 7; e++) for (let a = 0; a < 16; a++) {
                const el = (e + .5) / 7 * Math.PI / 2, az = (a + .5) / 16 * TAU, c = Math.cos(el), y = Math.sin(el), wt = c * y; let hit = false;
                for (let t = .15; t < 22 && !hit; t += .4) {
                    const X = r + c * Math.cos(az) * t, Z = c * Math.sin(az) * t, q = Math.hypot(X, Z), Y = y * t;
                    if (Y > PLATE.rimY + .1) break;
                    if (q < PLATE.R && (q < foot || Y > plateTop(q) - .45) && Y < plateTop(q)) hit = true;
                }
                w += wt; if (!hit) s += wt;
            }
            tab.push(r < foot - .5 ? .05 : s / w);
        }
        return (x, z) => { const k = Math.min(79.99, Math.hypot(x / PLATE.sx, z / PLATE.sz) / .35), i = k | 0; return mix(tab[i], tab[i + 1], k - i); };
    }
    function buildTable(scene, look) {
        // 中心ほど細かい格子。布はゆるい皺を持たせ、皿の下では平らに押さえる
        const N = 184, P = [], Nn = [], U = [], G = [], I = [], shade = plateShade();
        const warp = (s) => Math.sign(s) * Math.pow(Math.abs(s), 2.4) * 480, amp = look.wood ? 0 : look.wrinkle;
        const hgt = (x, z) => {
            if (!amp) return 0;
            // 畳み皺（長い尾根）と、置いたときのよれ
            const f = (a, o, w) => { const d = x * Math.cos(a) + z * Math.sin(a) - o + 1.6 * (fbm2(x * .05, z * .05, 5, 2) - .5) * 6; return Math.exp(-d * d / (w * w)); };
            let h = .55 * f(.42, -17, 1.1) + .45 * f(1.95, 19, 1.3) + .35 * f(-.5, 24, 1.5) + .5 * f(1.1, -27, 1.6) + .9 * (fbm2(x * .085 + 3, z * .085, 9, 2) - .42);
            return amp * Math.max(0, h) * smooth(.98, 1.35, Math.hypot(x / PLATE.sx, z / PLATE.sz) / PLATE.R);
        };
        for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
            const x = warp(i / N * 2 - 1), z = warp(j / N * 2 - 1), e = .25, gx = (hgt(x + e, z) - hgt(x - e, z)) / (2 * e), gz = (hgt(x, z + e) - hgt(x, z - e)) / (2 * e), l = Math.hypot(gx, 1, gz), s = shade(x, z);
            P.push(x, hgt(x, z) - .004, z); Nn.push(-gx / l, 1 / l, -gz / l); U.push(x / look.tile, z / look.tile); G.push(s, s, s, 1);
        }
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; I.push(a, a + 1, a + N + 2, a, a + N + 2, a + N + 1); }
        orient(P, I, Nn);
        const mesh = makeMesh("table", P, I, Nn, U, null, scene, new Float32Array(G)), m = new BABYLON.PBRMaterial("tableMat", scene, true);
        m.metallic = 0; m.albedoColor = new BABYLON.Color3(1, 1, 1); mesh.texs = [];
        if (look.wood) {
            // 板: 木目は板の長手に引き伸ばしたノイズ。節のまわりで年輪が曲がる
            // 【対策】正方形の画像では幅方向が粗く、導管が筆の跡になる。同じ画素数を幅方向へ寄せる
            const S = 2048, L = 512, A = new Uint8ClampedArray(S * L * 4), H = new Float32Array(S * L), O = new Uint8ClampedArray(S * L * 4), nb = 4, W = look.tile / nb, dk = lin3(look.dark), lt = lin3(look.light);
            for (let y = 0; y < L; y++) for (let x = 0; x < S; x++) {
                const cx = x / S * look.tile, v = y / L, cy = v * look.tile, b = Math.floor(cx / W), bx = cx - b * W, sd = b * 71 + 5;
                const kx = W * (.25 + .5 * h2(b, 1, 3)), ky = look.tile * h2(b, 2, 3); let dy = cy - ky; dy -= Math.round(dy / look.tile) * look.tile;
                // 年輪の座標 u: 板の幅方向に進み、長手にはごくゆっくり揺れる。節のまわりだけ膨らむ
                const kn = Math.exp(-((bx - kx) * (bx - kx) / 1.1 + dy * dy / 7)), u = bx + (bx - kx) * kn * 1.5 + 1.7 * (fbm2p(cx * .10, v * 2, Math.max(1, Math.round(look.tile * .10)), 2, sd, 2) - .5);
                const ring = Math.pow(.5 + .5 * Math.sin(u * (5.2 + b * .5) + 3.4 * n1(u * .7, sd)), 1.6), wide = n1(u * .9 + 3, sd + 1), fib = n2p(u * 11 + 40, v * 6, 4096, 6, sd + 3) * .6 + n2p(u * 24 + 40, v * 14, 4096, 14, sd + 4) * .4, pore = smooth(.70, .90, n2p(u * 17 + 90, v * 96, 4096, 96, sd + 9)) * smooth(.30, .60, wide + .3 * ring);
                const gap = smooth(0, .09, Math.min(bx, W - bx)), tn = .82 + .34 * h2(b, 3, 7), t = clamp(.10 + .38 * ring + .30 * wide + .34 * (fib - .3), 0, 1), i = (y * S + x) * 4;
                const c = mix3(dk, lt, t), q = tn * (1 - .34 * pore) * mix(.20, 1, gap) * (1 - .45 * kn);
                px(A, i, l2s(c[0] * q), l2s(c[1] * q), l2s(c[2] * q)); H[y * S + x] = gap * 1.8 + .16 * fib + .16 * ring - .22 * pore;
                px(O, i, 1, clamp(look.rough + .14 * (fib - .5) + .25 * pore + .3 * (1 - gap), 0, 1), 0);
            }
            m.albedoTexture = TexLab.make("woodA", S, L, scene, (d) => d.set(A)); m.metallicTexture = TexLab.make("woodO", S, L, scene, (d) => d.set(O), true);
            m.bumpTexture = TexLab.normal("woodN", S, L, H, .9, scene); m.roughness = 1; m.useRoughnessFromMetallicTextureGreen = true; m.useRoughnessFromMetallicTextureAlpha = false; m.useMetallnessFromMetallicTextureBlue = true;
            m.clearCoat.isEnabled = true; m.clearCoat.intensity = .22; m.clearCoat.roughness = .30;
            mesh.texs.push(m.albedoTexture, m.metallicTexture, m.bumpTexture);
        } else {
            // 縞は染めた経糸の並び。糸 1 本ごとの濃淡と、毛羽の白さを足す
            let sum = 0; for (const s of look.stripes) sum += s[0];
            const S = 1024, T = 256, rep = Math.max(1, Math.round(look.tile / sum)), sc = look.tile / (rep * sum), ed = []; let a = 0;
            for (let r = 0; r < rep; r++) for (const s of look.stripes) { ed.push([a, a + s[0] * sc, lin3(s[1])]); a += s[0] * sc; }
            m.albedoTexture = TexLab.make("clothA", S, T, scene, (d) => {
                for (let x = 0; x < S; x++) {
                    const u = (x + .5) / S * look.tile; let e = 0; while (e < ed.length - 1 && u >= ed[e][1]) e++;
                    const th = Math.floor(u / .1), c = ed[e][2], v = .92 + .12 * h2(th, 3, 5);
                    for (let y = 0; y < T; y++) { const q = v * (.95 + .10 * n2p(x / S * 90, y / T * 40, 90, 40, 7)); px(d, (y * S + x) * 4, l2s(c[0] * q + .012), l2s(c[1] * q + .012), l2s(c[2] * q + .012)); }
                }
            });
            // 平織り。経糸と緯糸が 1 本おきに上下する。糸の太さは 1 本ごとに違う
            const Z = 512, K = 32, H = new Float32Array(Z * Z);
            for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++) {
                const u = x / Z * K, v = y / Z * K, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, over = ((i + j) & 1) === 0;
                const wa = Math.sin(Math.PI * f) * (.8 + .4 * h2(i, 1, 9)), we = Math.sin(Math.PI * g) * (.8 + .4 * h2(1, j, 9));
                H[y * Z + x] = Math.max(over ? wa * (.55 + .45 * Math.sin(Math.PI * g)) : wa * .35, over ? we * .35 : we * (.55 + .45 * Math.sin(Math.PI * f))) + .25 * n2p(u * 3, v * 3, K * 3, K * 3, 3) + (look.rib ? look.rib * (.5 + .5 * Math.cos(TAU * u / 4)) : 0);
            }
            m.bumpTexture = TexLab.normal("clothN", Z, Z, H, 1.5, scene); m.bumpTexture.uScale = m.bumpTexture.vScale = look.tile / 3.2; m.bumpTexture.level = .8;
            m.roughness = .88; m.sheen.isEnabled = true; m.sheen.intensity = .25; m.sheen.color = new BABYLON.Color3(1, 1, 1); m.sheen.roughness = .5;
            mesh.texs.push(m.albedoTexture, m.bumpTexture);
        }
        for (const t of [m.albedoTexture, m.metallicTexture]) if (t) t.wAng = 0;
        glaze(m, {}); mesh.material = m;
        // 縞・板目の向き
        const c = Math.cos(look.turn), s = Math.sin(look.turn), uv = mesh.getVerticesData("uv"); for (let i = 0; i < uv.length; i += 2) { const u = uv[i], v = uv[i + 1]; uv[i] = u * c - v * s; uv[i + 1] = u * s + v * c; }
        mesh.setVerticesData("uv", uv);
        return mesh;
    }

    // ---- フォーク ----------------------------------------------------------
    // 局所系: x = 歯先(0) → 柄尻(19), y = 厚み, z = 幅。1 枚の板を打ち抜いて曲げた形なので、
    // 平面図の距離 × 厚みの距離 × 側面の反り で一体に作る（部品を継ぐと付け根が角張る）
    const FORK = { L: 19, bend: monoSpline([0, 1.6, 3.6, 5.8, 8.2, 12, 19], [.62, .34, .10, 0, .14, .50, .98]), halfW: monoSpline([0, 4.2, 5.0, 5.8, 7.0, 9, 14, 17.2, 19], [1.02, 1.02, 1.06, .84, .43, .36, .52, .80, .80]), tines: [-.861, -.287, .287, .861], web: 4.1 };
    let forkGeo = null;
    // 【対策】細い金属を升目（Surface Nets）から起こすと、角の丸みに点が 1 つしか乗らず、
    //         縁の照りが鋸の歯になる。断面の輪を長手に送れば、縁の点がきれいに並ぶ
    function forkMesh() {
        const g = new Geo(), thick = (x) => .085 + .055 * smooth(5, 9, x) - .02 * smooth(15, 19, x), r = .055, NA = 5, NB = 24, gap = .287 - .155;
        // 角丸の断面。上の面 → 右の縁 → 下の面 → 左の縁。面はわずかに丸い（平らだと映り込みが 1 色になり、白い板に見える）
        const ring = (hw, th, mid, crown) => {
            const q = Math.min(r, th * .8, hw * .9), B = hw - q, cr = Math.min(crown * th, th - q), A = th - q - cr, R = [], arch = (z, s) => R.push([z, s * (th - cr * z * z / (B * B)), 2 * cr * z / (B * B), s]);
            for (let i = 0; i <= mid; i++) arch(mix(-B, B, i / mid), 1);
            for (let i = 1; i < NA * 2; i++) { const a = Math.PI * i / (NA * 2), s = Math.sin(a), c = Math.cos(a); R.push([B + s * q, c * q + Math.sign(c) * A * (Math.abs(c) > 1e-6 ? 1 : 0), s, c]); }
            for (let i = 0; i <= mid; i++) arch(mix(B, -B, i / mid), -1);
            for (let i = 1; i < NA * 2; i++) { const a = Math.PI + Math.PI * i / (NA * 2), s = Math.sin(a), c = Math.cos(a); R.push([-B + s * q, c * q + Math.sign(c) * A * (Math.abs(c) > 1e-6 ? 1 : 0), s, c]); }
            return R;
        };
        const sweep = (xs, c, hw, th, mid, crown, front) => {
            const rows = [];
            for (const x of xs) {
                const h = hw(x), t = th(x), e = .03, dh = (hw(x + e) - hw(x - e)) / (2 * e);
                rows.push(ring(h, t, mid, crown(x)).map(([z, y, nz, ny]) => {
                    const X = front ? front(x, z) : x, s = (FORK.bend(clamp(X + e, 0, FORK.L)) - FORK.bend(clamp(X - e, 0, FORK.L))) / (2 * e);
                    return g.v([X, FORK.bend(clamp(X, 0, FORK.L)) + y, c + z], [-s * ny - dh * Math.abs(nz), ny, nz], 0, 0, [1, 1, 1]);
                }));
            }
            const K = rows[0].length;
            for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < K; k++) { const q = (k + 1) % K; g.q(rows[i][k], rows[i][q], rows[i + 1][q], rows[i + 1][k]); }
            return rows;
        };
        const seq = (a, b, n, p) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, Math.pow(i / n, p || 1)));
        // 本体: 手前の縁は、歯のあいだで半円にえぐれる
        const notch = (z) => { for (const c of [-.574, 0, .574]) { const d = Math.abs(z - c); if (d < gap) return Math.sqrt(gap * gap - d * d); } return 0; };
        const tail = (x) => x > 18.2 ? Math.sqrt(Math.max(0, 1 - ((x - 18.2) / .8) ** 2)) : 1;
        const body = sweep([...seq(FORK.web, 9, 40), ...seq(9.3, 18.2, 24), ...seq(18.25, 18.995, 12, .6)], 0, (x) => Math.max(.02, FORK.halfW(x) * tail(x)), thick, NB, (x) => .40 * smooth(FORK.web + .2, FORK.web + 2.2, x), (x, z) => x + notch(z) * smooth(FORK.web + .9, FORK.web, x));
        // 手前の口をふさぐ（上の縁と下の縁を、丸みをつけて結ぶ）
        const R0 = body[0], up = (i) => R0[i], dn = (i) => R0[NB + 1 + NA * 2 - 1 + (NB - i)], P = g.P; let last = null;
        for (let i = 0; i <= NB; i++) {
            const a = up(i) * 3, b = dn(i) * 3, z = P[a + 2], e = .01, sl = (notch(z + e) - notch(z - e)) / (2 * e), row = [];
            for (let k = 0; k <= 4; k++) { const t = k / 4, an = Math.PI * t; row.push(g.v([mix(P[a], P[b], t) - Math.sin(an) * .05, mix(P[a + 1], P[b + 1], t), z], [-Math.max(.05, Math.sin(an)), Math.cos(an), clamp(sl, -3, 3) * Math.sin(an)], 0, 0, [1, 1, 1])); }
            if (last) for (let k = 0; k < 4; k++) g.q(last[k], last[k + 1], row[k + 1], row[k]); last = row;
        }
        // 歯: 先へ細り、丸く終わる
        const tip = (x) => x < .16 ? Math.sqrt(Math.max(0, 1 - ((.16 - x) / .16) ** 2)) : 1;
        for (const c of FORK.tines) sweep([...seq(.002, .16, 7, 1.6), ...seq(.24, FORK.web + .01, 34)], c, (x) => Math.max(.012, .155 * (.62 + .38 * smooth(0, 1.6, x)) * tip(x)), (x) => thick(x) * (.60 + .40 * smooth(0, 1.2, x)) * (.35 + .65 * tip(x)), 3, (x) => .30 * smooth(FORK.web, FORK.web - 1.2, x));
        const pos = Float32Array.from(g.P), nor = Float32Array.from(g.N), idx = Uint32Array.from(g.I);
        return { P: pos, I: idx, N: nor };
    }
    function buildFork(scene, F, metal, glow) {
        if (!forkGeo) forkGeo = forkMesh();
        const n = forkGeo.P.length, P = new Float32Array(n), N = new Float32Array(n), I = forkGeo.I.slice();
        for (let i = 0; i < n; i += 3) for (let c = 0; c < 3; c++) {
            P[i + c] = F.o[c] + F.X[c] * forkGeo.P[i] + F.Y[c] * forkGeo.P[i + 1] + F.Z[c] * forkGeo.P[i + 2];
            N[i + c] = F.X[c] * forkGeo.N[i] + F.Y[c] * forkGeo.N[i + 1] + F.Z[c] * forkGeo.N[i + 2];
        }
        orient(P, I, N);
        const mesh = makeMesh("fork", P, I, N, null, null, scene, glow ? bakeGlow(glow, P, N) : null), m = new BABYLON.PBRMaterial("forkMat", scene, true);
        m.albedoColor = col3(metal.col); m.metallic = 1; m.roughness = metal.rough; glaze(m, {}); mesh.material = m; mesh.texs = [];
        return mesh;
    }
    // =================================================================
    // 10. Toppings : ウィンナー / ピーマン / 玉ねぎ / マッシュルーム ★
    // =================================================================
    // 具は「形」と「符号付き距離」を持つ。あとから落ちる麺は距離を見て、具の上へ
    // かぶさるか、脇へ逃げる。だから具は半分埋まり、麺が 1〜2 本またいで見える

    // ---- 断面を道に沿って押し出す（ピーマン・玉ねぎ） ----
    // sec(t) → [{a: 厚み方向, b: 幅方向, na, nb, part}]
    function sweepStrip(geo, path, ups, sec, color, uvS) {
        const n = path.length, fr = [], rows = []; let K = 0, arc = 0;
        for (let i = 0; i < n; i++) {
            const T = vnorm(vsub(path[Math.min(n - 1, i + 1)], path[Math.max(0, i - 1)])), Nn = vnorm(vsub(ups[i], vmul(T, vdot(ups[i], T))));
            fr.push({ T, N: Nn, B: vcross(T, Nn) });
        }
        for (let i = 0; i < n; i++) {
            const S = sec(i / (n - 1)), f = fr[i], p = path[i], row = []; K = S.length; if (i) arc += vlen(vsub(p, path[i - 1]));
            for (let k = 0; k <= K; k++) { const s = S[k % K], w = vadd(p, vadd(vmul(f.N, s.a), vmul(f.B, s.b))), nn = vadd(vmul(f.N, s.na), vmul(f.B, s.nb)); row.push(geo.v(w, nn, arc * uvS, s.b * uvS + .5, color(i / (n - 1), s, w, arc))); }
            rows.push(row);
        }
        for (let i = 0; i < n - 1; i++) for (let k = 0; k < K; k++) geo.q(rows[i][k], rows[i][k + 1], rows[i + 1][k + 1], rows[i + 1][k]);
        for (const [i, sg] of [[0, -1], [n - 1, 1]]) {
            const S = sec(i / (n - 1)), f = fr[i], p = path[i], nn = vmul(f.T, sg), id = [];
            const c = geo.v(vadd(p, vmul(f.T, sg * .01)), nn, arc * uvS, .5, color(i / (n - 1), { a: 0, b: 0, part: 2 }, p, arc));
            for (const s of S) id.push(geo.v(vadd(p, vadd(vmul(f.N, s.a), vmul(f.B, s.b))), nn, arc * uvS, s.b * uvS + .5, color(i / (n - 1), { a: s.a, b: s.b, part: 2 }, p, arc)));
            for (let k = 0; k < K; k++) geo.t(c, id[k], id[(k + 1) % K]);
        }
        return fr;
    }
    // 角の丸い薄板の断面。bow = 幅方向の反り（外皮が山になる）。part: 0 外皮 / 1 内側 / 2 切り口
    function slab(ha, hb, bow, nb) {
        const P = [], r = ha * .9, B = hb - r;
        for (let i = 0; i <= nb; i++) P.push([ha, mix(-B, B, i / nb), 1, 0, 0]);
        for (let i = 1; i < 6; i++) { const a = Math.PI * i / 6; P.push([Math.cos(a) * ha, B + Math.sin(a) * r, Math.cos(a), Math.sin(a), 2]); }
        for (let i = 0; i <= nb; i++) P.push([-ha, mix(B, -B, i / nb), -1, 0, 1]);
        for (let i = 1; i < 6; i++) { const a = Math.PI + Math.PI * i / 6; P.push([Math.cos(a) * ha, -B + Math.sin(a) * r, Math.cos(a), Math.sin(a), 2]); }
        return P.map(([a, b, na, nn, part]) => { const s = -2 * bow * b, l = Math.hypot(na, nn - na * s) || 1; return { a: a - bow * b * b, b, na: na / l, nb: (nn - na * s) / l, part }; });
    }
    // 押し出した帯の距離（断面を角丸の箱とみなす）
    function stripSolid(path, fr, ha, hbAt) {
        const n = path.length; let c = [0, 0, 0]; for (const p of path) c = vadd(c, p); c = vmul(c, 1 / n);
        let rad = 0; for (const p of path) rad = Math.max(rad, vlen(vsub(p, c)));
        return {
            c, rad: rad + hbAt(.5) + .1, sdf(x, y, z, g) {
                let best = 1e9, bi = 0; for (let i = 0; i < n; i++) { const p = path[i], d = (x - p[0]) ** 2 + (y - p[1]) ** 2 + (z - p[2]) ** 2; if (d < best) { best = d; bi = i; } }
                const f = fr[bi], p0 = path[bi], dx = x - p0[0], dy = y - p0[1], dz = z - p0[2], a = dx * f.N[0] + dy * f.N[1] + dz * f.N[2], b = dx * f.B[0] + dy * f.B[1] + dz * f.B[2], qa = Math.abs(a) - ha, qb = Math.abs(b) - hbAt(bi / (n - 1)), t = bi === 0 || bi === n - 1 ? (dx * f.T[0] + dy * f.T[1] + dz * f.T[2]) * (bi ? 1 : -1) : -1;
                if (t > Math.max(qa, qb, 0)) { const s = bi === 0 ? -1 : 1; g[0] = f.T[0] * s; g[1] = f.T[1] * s; g[2] = f.T[2] * s; return t; }
                const A = Math.max(qa, 0), B = Math.max(qb, 0), l = Math.sqrt(A * A + B * B), sa = a < 0 ? -1 : 1, sb = b < 0 ? -1 : 1;
                let u, v; if (l > 1e-6) { u = A / l * sa; v = B / l * sb; } else if (qa > qb) { u = sa; v = 0; } else { u = 0; v = sb; }
                for (let k = 0; k < 3; k++) g[k] = f.N[k] * u + f.B[k] * v;
                return l > 1e-6 ? l : Math.max(qa, qb);
            }
        };
    }
    // 盛りの面をなぞる道。かたさ stiff ぶんだけ、谷へ落ちずに渡る
    function drape(roof, x, z, head, len, curl, lift, stiff, n, seed, round) {
        const P = [], q = [], ds = len / (n - 1); let h = head, X = x, Z = z;
        for (let i = 0; i < n; i++) { P.push([X, 0, Z]); h += (curl + .25 * (n1(i * ds * .5, seed) - .5)) * ds; X += Math.cos(h) * ds; Z += Math.sin(h) * ds; }
        const mx = P.reduce((s, p) => s + p[0], 0) / n - x, mz = P.reduce((s, p) => s + p[2], 0) / n - z; for (const p of P) { p[0] -= mx; p[2] -= mz; }
        for (const p of P) q.push(roof.soft(p[0], p[2]) + lift);
        const y = q.slice();
        for (let it = 0; it < stiff; it++) for (let i = 0; i < n; i++) { const a = y[Math.max(0, i - 1)], b = y[Math.min(n - 1, i + 1)], m = i === 0 ? 2 * y[1] - y[2] : i === n - 1 ? 2 * y[n - 2] - y[n - 3] : (a + b) * .5; y[i] = Math.max(mix(y[i], m, .5), q[i] - .05); }
        // 【対策】盛りの肩にそのまま沿わせると、板金のように直角に折れる。肩の角を丸めて少し
        //         食い込ませる。食い込んだぶんの麺は、あとで距離を見て脇へ逃げる
        for (let it = 0; it < round; it++) { let a = y[0]; for (let i = 1; i < n - 1; i++) { const b = y[i]; y[i] = (a + 2 * b + y[i + 1]) / 4; a = b; } y[0] = 2 * y[1] - y[2]; y[n - 1] = 2 * y[n - 2] - y[n - 3]; }
        let sink = 0; for (let i = 0; i < n; i++) sink = Math.max(sink, q[i] - y[i]); sink = Math.max(0, sink - .20);
        for (let i = 0; i < n; i++) P[i][1] = y[i] + sink;
        // 急な面では道のりが伸びる。まん中から数えて元の長さで切り、等間隔に取り直す
        const S = [0]; for (let i = 1; i < n; i++) S.push(S[i - 1] + vlen(vsub(P[i], P[i - 1]))); const L = S[n - 1], s0 = (L - len) / 2, Q = []; let k = 0;
        for (let i = 0; i < n; i++) { const s = s0 + len * i / (n - 1); while (k < n - 2 && S[k + 1] < s) k++; const t = (s - S[k]) / (S[k + 1] - S[k] || 1); Q.push([0, 1, 2].map((c) => mix(P[k][c], P[k + 1][c], t))); }
        return Q;
    }

    // ---- ウィンナー: 円柱を 2 枚の平行な面で斜めに切った形 ----
    // 高さ y での断面は楕円で、中心が y·tanφ だけずれていく。皮は切り口で少し縮んで
    // 縁になり、中身は火が入ってわずかに盛り上がる
    function wiener(geoS, geoC, o, F, r, t, phi, seed) {
        const rng = new Rng(seed), tp = Math.tan(phi), rx = r / Math.cos(phi), NA = 56, W = (x, y, z) => [0, 1, 2].map((k) => o[k] + F.X[k] * x + F.Y[k] * y + F.Z[k] * z), D = (x, y, z) => [0, 1, 2].map((k) => F.X[k] * x + F.Y[k] * y + F.Z[k] * z);
        const wob = (a) => 1 + .030 * (n1(a / TAU * 7 + 3, seed) - .5) + .02 * Math.sin(3 * a + seed), skin = lin3([.820, .375, .140]), deep = lin3([.520, .180, .060]), sauce = lin3([.880, .400, .085]);
        const cover = rng.range(.2, .7), burn = rng.range(.3, .9), ys = [-1, -.96, -.84, -.6, -.3, 0, .3, .6, .84, .96, 1], rowS = [];
        for (const v of ys) {
            const y = v * t / 2, e = Math.abs(v), sh = e > .9 ? .955 : e > .8 ? .985 : 1.0, row = [];
            for (let a = 0; a <= NA; a++) {
                const th = a / NA * TAU, c = Math.cos(th), s = Math.sin(th), k = wob(th) * sh * (1 + .012 * (n2(th * 6, v * 2, seed) - .5));
                const p = W(c * rx * k + y * tp, y, s * r * k), nl = vnorm([c * Math.cos(phi), -c * Math.sin(phi), s]), n = D(nl[0], nl[1] + v * (e > .8 ? .5 : 0), nl[2]);
                const m = fbm3(p[0] * 1.6, p[1] * 1.6, p[2] * 1.6, seed, 3), q = fbm3(p[0] * .9 + 9, p[1] * .9, p[2] * .9, seed + 5, 2);
                let C = mix3(skin, deep, smooth(.50, .76, m) * burn * .85); C = mix3(C, sauce, smooth(.44, .66, q) * cover * .8);
                if (e > .8) C = mix3(C, deep, .35 * burn);
                row.push(geoS.v(p, n, th * r * .30, y * .30 + th * .02, C));
            }
            rowS.push(row);
        }
        for (let i = 0; i < ys.length - 1; i++) for (let a = 0; a < NA; a++) geoS.q(rowS[i][a], rowS[i][a + 1], rowS[i + 1][a + 1], rowS[i + 1][a]);
        const meat = lin3([.955, .690, .500]), pink = lin3([.930, .580, .390]), brown = lin3([.700, .345, .130]), char = lin3([.330, .130, .055]), orange = lin3([.915, .480, .150]), ox = rng.range(0, 9), oz = rng.range(0, 9);
        for (const sg of [-1, 1]) {
            const RS = [0, .16, .32, .48, .64, .78, .90, .965, 1], rows = [];
            for (const f of RS) {
                const row = [];
                for (let a = 0; a <= NA; a++) {
                    const th = a / NA * TAU, c = Math.cos(th), s = Math.sin(th), k = wob(th) * .955 * f, x = c * rx * k, z = s * r * k;
                    const dome = .055 * (1 - f * f) - .035 * smooth(.86, 1, f) + .070 * (fbm2(x * 1.5 + ox, z * 1.5 + oz, seed + sg, 3) - .5), y = sg * (t / 2 + dome);
                    const p = W(x + y * tp, y, z), n = D(c * f * .10, sg, s * f * .10), m = fbm2(x * 1.1 + ox, z * 1.1 + oz, seed + 21 + sg, 3), q = fbm2(x * .7 + oz, z * .7 + ox, seed + 31 + sg, 2);
                    let C = mix3(meat, pink, clamp(.25 + .9 * (fbm2(x * .8, z * .8, seed + 3, 2) - .4) + .5 * smooth(.6, 1, f), 0, 1));
                    C = mix3(C, orange, clamp(.22 + 2.4 * (q - .47), 0, .85) * (.35 + .70 * cover)); C = mix3(C, brown, clamp(smooth(.54, .72, m) * burn * .75 + .6 * burn * smooth(.82, .98, f), 0, .85)); C = mix3(C, char, smooth(.64, .76, m + .12 * smooth(.7, 1, f)) * burn * .6);
                    row.push(geoC.v(p, n, (x + ox) * .36, (z + oz) * .36, C));
                }
                rows.push(row);
            }
            for (let i = 0; i < RS.length - 1; i++) for (let a = 0; a < NA; a++) geoC.q(rows[i][a], rows[i][a + 1], rows[i + 1][a + 1], rows[i + 1][a]);
        }
        const cp = Math.cos(phi), sp = Math.sin(phi);
        return {
            c: o, rad: Math.hypot(rx + t * .5 * Math.abs(tp), t) + .1, sdf(x, y, z, g) {
                const X = F.X, Y = F.Y, Z = F.Z, dx = x - o[0], dy = y - o[1], dz = z - o[2], a = dx * X[0] + dy * X[1] + dz * X[2], b = dx * Y[0] + dy * Y[1] + dz * Y[2], c = dx * Z[0] + dy * Z[1] + dz * Z[2], u = (a - b * tp) * cp, w = Math.sqrt(u * u + c * c), qs = w - r, qc = Math.abs(b) - t / 2;
                if (qs > qc) { const e = u / (w || 1), n0 = e * cp, n1 = -e * sp, n2 = c / (w || 1); g[0] = X[0] * n0 + Y[0] * n1 + Z[0] * n2; g[1] = X[1] * n0 + Y[1] * n1 + Z[1] * n2; g[2] = X[2] * n0 + Y[2] * n1 + Z[2] * n2; return qs; }
                const s = b < 0 ? -1 : 1; g[0] = F.Y[0] * s; g[1] = F.Y[1] * s; g[2] = F.Y[2] * s; return qc;
            }
        };
    }
    // 平たい物を盛りの上に置く: 下の点の高さから面を決め、少し沈める
    function rest(roof, x, z, yaw, hx, hz, t, sink) {
        const c = Math.cos(yaw), s = Math.sin(yaw), Q = [];
        for (let i = -2; i <= 2; i++) for (let k = -1; k <= 1; k++) { const u = i / 2 * hx * .85, v = k * hz * .8; Q.push([u, v, roof.soft(x + u * c - v * s, z + u * s + v * c)]); }
        let a = 0, b = 0, m = 0, su = 0, sv = 0; for (const q of Q) { m += q[2] / Q.length; su += q[0] * q[0]; sv += q[1] * q[1]; } for (const q of Q) { a += q[0] * (q[2] - m) / su; b += q[1] * (q[2] - m) / sv; }
        a = clamp(a, -1.1, 1.1); b = clamp(b, -1.1, 1.1);
        const X = vnorm([c, a, s]), Zt = [-s, b, c], Y0 = vnorm(vcross(Zt, X)), Y = Y0[1] < 0 ? vmul(Y0, -1) : Y0, Z = vcross(X, Y);
        const over = Q.map((q) => q[2] - m - a * q[0] - b * q[1]).sort((p, q) => q - p)[2], lift = over + t / 2 - sink;
        return { o: vadd([x, m, z], vmul(Y, lift)), F: { X, Y, Z } };
    }

    function layoutToppings(roof, T, seed, taken) {
        const rng = new Rng(seed ^ 0x70FF), used = taken || [], out = { solids: [], build: [], pts: [], used };
        // 置き場所: 頂のまわりに黄金角で散らし、近すぎる所は避ける
        let step = rng.range(0, 6);
        const spot = (rMin, rMax, gap) => {
            for (let k = 0; k < 60; k++) {
                step += 2.39996; const r = mix(rMin, rMax, Math.sqrt(rng.next())), x = Math.cos(step) * r + .2, z = Math.sin(step) * r - .3;
                if (used.every((u) => Math.hypot(u[0] - x, u[1] - z) > (gap + u[2]) * (k > 30 ? .7 : 1))) { used.push([x, z, gap]); return [x, z]; }
            }
            const a = rng.range(0, TAU); return [Math.cos(a) * rMax, Math.sin(a) * rMax];
        };
        // 帯の上面を盛りに足し、次の具がその上に乗るようにする
        const pile = (P, fr, th, wAt) => { P.forEach((p, k) => { for (let q = -2; q <= 2; q++) roof.put(vadd(p, vadd(vmul(fr[k].N, th * Math.sign(fr[k].N[1] || 1)), vmul(fr[k].B, q / 2 * wAt(k / (P.length - 1)))))); }); roof.soften(); };
        const cloud = (path, w, col) => { for (const p of path) out.pts.push([p, w, col]); };
        for (let i = 0; i < T.onion; i++) {
            const [x, z] = spot(1, 6.2, .7), len = rng.range(3.4, 5.6), sd = rng.int(1e6), hw = rng.range(.38, .62), th = rng.range(.060, .085);
            const P = drape(roof, x, z, rng.range(0, TAU), len, rng.range(.20, .46) * (rng.next() < .5 ? -1 : 1), th - rng.range(.0, .10), 34, 30, sd, 8);
            const wAt = (t) => hw * Math.pow(Math.max(.02, Math.sin(Math.PI * mix(.05, .95, t))), .55), ups = P.map((p, k) => vnorm(vadd(roof.slope(p[0], p[2]), [rng.range(-.02, .02) + .35 * Math.sin(k * .2 + sd), 0, 0])));
            const fr = P.map((p, k) => { const T1 = vnorm(vsub(P[Math.min(29, k + 1)], P[Math.max(0, k - 1)])), N = vnorm(vsub(ups[k], vmul(T1, vdot(ups[k], T1)))); return { T: T1, N, B: vcross(T1, N) }; });
            out.solids.push(stripSolid(P, fr, th, wAt)); cloud(P, .32, [.80, .58, .30]); pile(P, fr, th, wAt);
            out.build.push((g) => {
                // 火の通った玉ねぎは半透明。薄い縁ほどソースの橙が透け、繊維の筋が長手に走る
                const pale = lin3([.950, .750, .430]), warm = lin3([.935, .610, .215]), edge = lin3([.880, .475, .120]), vein = lin3([.975, .870, .640]);
                sweepStrip(g.onion, P, ups, (t) => slab(th * (.62 + .38 * Math.sin(Math.PI * t)), wAt(t), .62, 20), (t, s, p) => {
                    const f = fbm3(p[0] * .7, p[1] * .7, p[2] * .7, sd, 2), l = smooth(.45, .95, .5 + .5 * Math.sin(s.b / wAt(t) * 15 + 1.4 * n1(t * 3, sd))), e = smooth(.55, 1, Math.abs(s.b) / wAt(t));
                    return mix3(mix3(mix3(pale, warm, clamp(.42 + 1.9 * (f - .48) + (s.part === 1 ? .2 : 0), 0, 1)), vein, .17 * l * (1 - e)), edge, .50 * e + (s.part === 2 ? .15 : 0));
                }, .5);
            });
        }
        for (let i = 0; i < T.pepper; i++) {
            const [x, z] = spot(.8, 5.6, .9), len = rng.range(4.2, 6.6), sd = rng.int(1e6), hw = rng.range(.32, .48), th = rng.range(.120, .150);
            const P = drape(roof, x, z, rng.range(0, TAU), len, rng.range(-.16, .16), th - rng.range(-.02, .12), 120, 30, sd, 46), ups = P.map((p) => roof.slope(p[0], p[2]));
            const wAt = (t) => hw * (.80 + .20 * Math.sin(Math.PI * t) + .10 * (n1(t * 4, sd + 1) - .5));
            const fr = P.map((p, k) => { const T1 = vnorm(vsub(P[Math.min(29, k + 1)], P[Math.max(0, k - 1)])), N = vnorm(vsub(ups[k], vmul(T1, vdot(ups[k], T1)))); return { T: T1, N, B: vcross(T1, N) }; });
            const flip = rng.next() < .16;
            out.solids.push(stripSolid(P, fr, th, wAt)); cloud(P, .42, [.24, .42, .10]); pile(P, fr, th, wAt);
            out.build.push((g) => pepperStrip(g.pepper, P, flip ? ups.map((u) => vmul(u, -1)) : ups, th, wAt, sd));
        }
        for (let i = 0; i < T.ring; i++) {
            // 輪切り: 3〜4 房のくぼみがある輪の 7 割ほど
            const [x, z] = spot(1, 5.2, 1.3), sd = rng.int(1e6), R = rng.range(1.35, 1.75), a0 = rng.range(0, TAU), sp = rng.range(3.8, 5.4), lob = 3 + rng.int(2), th = .12, hw = rng.range(.24, .32), P = [], n = 40;
            const q = rest(roof, x, z, rng.range(0, TAU), R, R, hw * 2, .16);
            for (let k = 0; k < n; k++) { const a = a0 + sp * k / (n - 1), r = R * (1 + .10 * Math.cos(lob * a)); P.push(vadd(q.o, vadd(vmul(q.F.X, Math.cos(a) * r), vmul(q.F.Z, Math.sin(a) * r)))); }
            const ups = P.map((p) => vnorm(vsub(p, q.o))), fr = P.map((p, k) => { const T1 = vnorm(vsub(P[Math.min(n - 1, k + 1)], P[Math.max(0, k - 1)])), N = vnorm(vsub(ups[k], vmul(T1, vdot(ups[k], T1)))); return { T: T1, N, B: vcross(T1, N) }; });
            out.solids.push(stripSolid(P, fr, th, () => hw)); cloud(P, .3, [.24, .42, .10]);
            out.build.push((g) => pepperStrip(g.pepper, P, ups, th, () => hw, sd));
        }
        for (let i = 0; i < T.mush; i++) {
            const [x, z] = spot(1.4, 5.6, 1.1), sd = rng.int(1e6), sc = rng.range(1.05, 1.35), t = rng.range(.30, .38), q = rest(roof, x, z, rng.range(0, TAU), sc, sc * .8, t, .14);
            const pts = []; for (let a = 0; a < 6; a++) pts.push(vadd(q.o, vadd(vmul(q.F.X, Math.cos(a) * sc * .6), vmul(q.F.Z, Math.sin(a) * sc * .5)))); cloud(pts, .5, [.55, .38, .20]);
            out.solids.push({ c: q.o, rad: sc + .3, sdf(X, Y, Z, g) { const d = [X - q.o[0], Y - q.o[1], Z - q.o[2]], a = vdot(d, q.F.X), b = vdot(d, q.F.Y), c = vdot(d, q.F.Z), e = Math.hypot(a, c * 1.15) - sc * .92, f = Math.abs(b) - t / 2; if (e > f) { const l = Math.hypot(a, c) || 1; for (let k = 0; k < 3; k++) g[k] = (q.F.X[k] * a + q.F.Z[k] * c) / l; return e; } const s = b < 0 ? -1 : 1; for (let k = 0; k < 3; k++) g[k] = q.F.Y[k] * s; return f; } });
            out.build.push((g) => mushroom(g.mush, q.o, q.F, sc, t, sd));
        }
        for (let i = 0; i < T.wiener; i++) {
            const diag = T.cut === "diag", r = rng.range(.86, .98), phi = diag ? rng.range(.98, 1.14) : rng.range(.10, .30), t = diag ? rng.range(.62, .82) : rng.range(.85, 1.25), rx = r / Math.cos(phi);
            const [x, z] = spot(diag ? .6 : .8, 5.0, diag ? 1.35 : 1.1), sd = rng.int(1e6), q = rest(roof, x, z, rng.range(0, TAU), rx, r, t, rng.range(.10, .30));
            // 何枚かは傾いて寄りかかる
            const tilt = rng.gauss(0, .16), c = Math.cos(tilt), s = Math.sin(tilt), Y = vadd(vmul(q.F.Y, c), vmul(q.F.Z, s)), F = { X: q.F.X, Y, Z: vcross(q.F.X, Y) };
            const pts = []; for (let a = -2; a <= 2; a++) pts.push(vadd(q.o, vmul(F.X, a / 2 * rx * .7))); cloud(pts, r * t * .9, [.70, .34, .20]);
            const dummy = new Geo(); out.solids.push(wiener(dummy, dummy, q.o, F, r, t, phi, sd));
            for (let a = 0; a < 24; a++) for (const f of [.2, .5, .8, 1]) { const u = Math.cos(a / 24 * TAU) * rx * f + t / 2 * Math.tan(phi), v = Math.sin(a / 24 * TAU) * r * f; roof.put(vadd(q.o, vadd(vadd(vmul(F.X, u), vmul(F.Y, t / 2)), vmul(F.Z, v)))); }
            roof.soften();
            out.build.push((g) => wiener(g.skin, g.cut, q.o, F, r, t, phi, sd));
        }
        return out;
    }
    function pepperStrip(geo, P, ups, th, wAt, sd) {
        const skin = lin3([.250, .390, .055]), lit = lin3([.400, .530, .095]), olive = lin3([.500, .470, .085]), flesh = lin3([.640, .670, .230]), inner = lin3([.700, .690, .310]), sauce = lin3([.830, .400, .080]);
        sweepStrip(geo, P, ups, (t) => slab(th * (1 + .22 * (n1(t * 5, sd + 3) - .5)), wAt(t), .42 + .35 * (n1(t * 4 + 7, sd + 4) - .5), 10), (t, s, p) => {
            const f = fbm3(p[0] * .9, p[1] * .9, p[2] * .9, sd, 3), q = fbm3(p[0] * .7 + 5, p[1] * .7, p[2] * .7, sd + 7, 2);
            const c = s.part === 0 ? mix3(mix3(skin, lit, clamp(.5 + 1.8 * (f - .5), 0, 1)), olive, .45 * smooth(.45, .75, q)) : s.part === 2 ? mix3(flesh, lit, .25 + .3 * f) : mix3(inner, flesh, f);
            return mix3(c, sauce, .60 * smooth(.50, .72, q) * (s.part === 0 ? .75 : 1));
        }, .5);
    }
    // マッシュルームの薄切り: かさ・ひだ・軸の輪郭を 1 本の曲線で
    function mushroom(geo, o, F, sc, t, sd) {
        const N = 72, L = [];
        for (let i = 0; i < N; i++) {
            const a = i / N * TAU, c = Math.cos(a), s = Math.sin(a);     // s > 0 がかさの側
            let r = s > -.15 ? 1 : 0; const cap = .98 * Math.pow(Math.max(0, s + .15) / 1.15, .12);
            r = s > -.15 ? cap : 0; const st = .30 / Math.max(.30, Math.abs(c)), dn = s < -.15 ? Math.min(st, .92 / Math.max(.3, -s)) : 0, y = Math.max(r, dn);
            L.push([c * y, s * (s > 0 ? .70 : 1) * y]);
        }
        // 角をならす
        for (let k = 0; k < 3; k++) { const M = L.map((p) => p.slice()); for (let i = 0; i < N; i++) for (let c = 0; c < 2; c++) L[i][c] = (M[(i + N - 1) % N][c] + 2 * M[i][c] + M[(i + 1) % N][c]) / 4; }
        const rim = lin3([.370, .205, .095]), flesh = lin3([.830, .660, .430]), gill = lin3([.235, .125, .062]), sauce = lin3([.780, .420, .150]);
        const W = (x, y, z) => [0, 1, 2].map((k) => o[k] + (F.X[k] * x + F.Z[k] * z) * sc + F.Y[k] * y);
        for (const sg of [-1, 1]) {
            const rows = [], RS = [0, .25, .5, .7, .84, .94, 1];
            for (const f of RS) rows.push(L.map((p) => {
                const x = p[0] * f, z = p[1] * f, w = W(x, sg * (t / 2 - .06 * smooth(.88, 1, f)), z), m = fbm3(w[0] * 1.2, w[1] * 1.2, w[2] * 1.2, sd, 3);
                const g = smooth(.16, .06, Math.abs(z + .02 - .10 * Math.abs(x))) * smooth(.30, .42, Math.abs(x)) * smooth(.98, .80, Math.abs(x));
                let c = mix3(flesh, sauce, clamp(.3 + 1.4 * (m - .45), 0, .8)); c = mix3(c, gill, g * .85); c = mix3(c, rim, smooth(.88, .99, f) * .8);
                return geo.v(w, vadd(vmul(F.Y, sg), vmul(vadd(vmul(F.X, p[0]), vmul(F.Z, p[1])), smooth(.85, 1, f) * .8)), x * .3 + .5, z * .3 + .5, c);
            }));
            for (let i = 0; i < RS.length - 1; i++) for (let a = 0; a < N; a++) { const b = (a + 1) % N; geo.q(rows[i][a], rows[i][b], rows[i + 1][b], rows[i + 1][a]); }
        }
        const A = [], B = []; L.forEach((p, i) => { const q = L[(i + 1) % N], r = L[(i + N - 1) % N], n = vnorm(vadd(vmul(F.X, q[1] - r[1]), vmul(F.Z, -(q[0] - r[0])))), nn = vdot(n, vadd(vmul(F.X, p[0]), vmul(F.Z, p[1]))) < 0 ? vmul(n, -1) : n; A.push(geo.v(W(p[0], t / 2 - .06, p[1]), nn, .5, .5, rim)); B.push(geo.v(W(p[0], -t / 2 + .06, p[1]), nn, .5, .5, rim)); });
        for (let a = 0; a < N; a++) { const b = (a + 1) % N; geo.q(A[a], A[b], B[b], B[a]); }
    }
    // =================================================================
    // 10b. Twirl : フォークに巻いて持ち上げた麺 ★
    // =================================================================
    // 巻きは「数本が並んだ帯を、歯のまわりにくるくる巻き取った」形。断面で見ると渦巻きで、
    // 外の周ほど半径が太さ 1 本ぶんずつ増える。帯ごとに巻く面を少し傾けると交差が出る。
    // 端は巻きの下側から離れて垂れ、盛りの上へ落ちる（ここは物理にまかせる）
    function forkPose(top, rng) {
        const C = [2.6 + rng.range(-.3, .3), top + 4.3, -1.5 + rng.range(-.3, .3)];
        const X = vnorm([.56 + rng.range(-.05, .05), .70, .46 + rng.range(-.05, .05)]);      // 歯先 → 柄
        let Y = vnorm(vsub([-.25, 1, -.55], vmul(X, vdot([-.25, 1, -.55], X))));
        const Z = vcross(X, Y), tw = 1.75;                                                    // 巻きの中心（歯先から）
        return { o: vsub(C, vmul(X, tw)), X, Y, Z, C, tw };
    }
    function twirl(rods, F, roof, rng, R) {
        const L = rods.L, D = 2 * R, out = [], at = (x, y, z) => [0, 1, 2].map((k) => F.o[k] + F.X[k] * x + F.Y[k] * y + F.Z[k] * z);
        // 局所系での真下の角度（ここで巻きから離れる）
        const dn = Math.atan2(-F.Z[1], -F.Y[1]);
        const bands = [{ n: 5, r0: .06, turns: 2.6, x: 1.6, tilt: .20, ph: .4 }, { n: 6, r0: 1.02, turns: 1.7, x: 1.9, tilt: -.34, ph: 2.1 }, { n: 5, r0: 1.62, turns: 1.05, x: 1.35, tilt: .42, ph: 4.0 }];
        for (const B of bands) for (let j = 0; j < B.n; j++) {
            const pts = [], pin = [], off = (j - (B.n - 1) / 2) * D * 1.05, t1 = dn + rng.range(-.35, .35), total = B.turns * TAU, da = .02;
            // 渦を弧長で刻む
            let a = t1 - total, acc = L, prev = null;
            while (a < t1) {
                const u = (a - (t1 - total)) / TAU, g = B.r0 + D * 1.02 * u, ry = .16 + R + g * .92, rz = .98 + R + g * .86, w = 1 + .035 * Math.sin(2 * a + B.ph + j * .3);
                const x = B.x + off + B.tilt * Math.sin(a + B.ph) + .06 * Math.sin(a * 1.7 + j), p = at(x, FORK.bend(clamp(x, 0, 4)) + ry * w * Math.cos(a), rz * w * Math.sin(a));
                if (prev) acc += vlen(vsub(p, prev)); prev = p;
                if (acc >= L) { pts.push(p[0], p[1], p[2]); pin.push(1); acc = 0; }
                a += da;
            }
            // 垂れ: 接線方向へ少し出てから真下へ。余りは盛りの上で外へ寝かせる
            const n0 = pts.length / 3; let p = pts.slice(-3), v = vnorm(vsub(p, pts.slice(-6, -3)));
            const want = Math.max(4, Math.round(rng.range(4.5, 11) / L)); let dir = rng.range(0, TAU);
            for (let k = 0; k < want; k++) {
                const h = p[1] - roof.soft(p[0], p[2]);
                if (h > 1.0) v = vnorm(vadd(vmul(v, .62), [0, -.38, 0])); else { v = vnorm(vadd(vmul(v, .55), vmul([Math.cos(dir), .03, Math.sin(dir)], .45))); dir += rng.range(-.25, .25); }
                p = vadd(p, vmul(v, L)); if (p[1] < roof.soft(p[0], p[2]) + R + .3) p[1] = roof.soft(p[0], p[2]) + R + .3;
                pts.push(p[0], p[1], p[2]); pin.push(0);
            }
            out.push({ s: rods.add(Float64Array.from(pts), { tone: rng.range(-1, 1), seed: rng.int(1 << 20), twirl: true }), pin, n0 });
        }
        rods.init();
        return out;
    }
    // =================================================================
    // 9. Scene : カメラ / 灯 / 影 / 仕上げ
    // =================================================================
    const scene = new BABYLON.Scene(engine);
    scene.clearColor = new BABYLON.Color4(.03, .028, .026, 1);
    scene.environmentTexture = await makeEnvironment(scene);
    scene.environmentIntensity = 1;

    const camera = new BABYLON.ArcRotateCamera("cam", VIEW.alpha, VIEW.beta, VIEW.radius, new V3(VIEW.at[0], VIEW.at[1], VIEW.at[2]), scene);
    camera.attachControl(true);
    camera.wheelPrecision = 4; camera.panningSensibility = 240;
    // 【対策】maxZ の既定（10000）のままだと深度の刻みが粗く、細い麺の前後がちらつく
    camera.minZ = 3; camera.maxZ = 560; camera.lowerRadiusLimit = 16; camera.upperRadiusLimit = 160; camera.upperBetaLimit = 1.46;
    // 縦長の画面では画角を広げて、皿の幅を保つ
    const frameDish = () => { const a = engine.getRenderWidth() / Math.max(1, engine.getRenderHeight()); camera.fov = Math.min(1.2, 2 * Math.atan(Math.tan(VIEW.fov / 2) * Math.max(1, 1.30 / a))); };
    frameDish(); scene.onBeforeRenderObservable.add(frameDish);
    scene.cameraToUseForPointers = camera;

    // キー: 窓からの直射。PCSS で「接している所は鋭く、離れるほどぼける」影にする
    const key = new BABYLON.DirectionalLight("key", new V3(KEY.dir[0], KEY.dir[1], KEY.dir[2]), scene);
    key.position = new V3(-KEY.dir[0] * 40, -KEY.dir[1] * 40, -KEY.dir[2] * 40);
    key.intensity = KEY.E; key.diffuse = new BABYLON.Color3(KEY.col[0], KEY.col[1], KEY.col[2]); key.specular = new BABYLON.Color3(1.0, .98, .94);
    key.autoUpdateExtends = false; key.orthoLeft = key.orthoBottom = -19; key.orthoRight = key.orthoTop = 19; key.shadowMinZ = 10; key.shadowMaxZ = 70;
    const sg = new BABYLON.ShadowGenerator(4096, key);
    // 影の標本は少なめ（遮る物を探す 16 + ぼかす 16）。96 に増やしても見分けがつかず、内蔵 GPU では
    // 描画の速さが半分になる（実測 40 → 24 fps。輪郭の MSAA 2 倍と合わせた値）
    sg.useContactHardeningShadow = true; sg.contactHardeningLightSizeUVRatio = .030; sg.filteringQuality = BABYLON.ShadowGenerator.QUALITY_LOW;
    sg.bias = .0009; sg.normalBias = .012; sg.setDarkness(0);
    // 料理も灯も動かないので、影の地図は作り直した直後だけ描き、そのあとは止めて使い回す
    // 【対策】最初の 1 コマで止めると、シェーダーの用意が間に合わない物の影が永久に抜ける
    const smap = sg.getShadowMap(); let still = 0;
    const wakeShadow = () => { still = 0; smap.refreshRate = 1; };
    scene.onAfterRenderObservable.add(() => { if (still >= 0 && ++still > 20 && scene.isReady()) { still = -1; smap.refreshRate = 0; } });

    // 【対策】SSAO2 は既定で 8bit の中間バッファを通るため、仕上げの前に白が頭打ちに
    //         なり、照りも白い皿も灰色に眠る。遮蔽は頂点に焼いてあるので使わない
    const dp = new BABYLON.DefaultRenderingPipeline("dp", true, scene, [camera]);
    dp.samples = 2; dp.fxaaEnabled = true;
    dp.bloomEnabled = true; dp.bloomThreshold = 1.0; dp.bloomWeight = .16; dp.bloomKernel = 48; dp.bloomScale = .5;
    dp.sharpenEnabled = true; dp.sharpen.edgeAmount = .14;
    dp.depthOfFieldEnabled = VIEW.dof; dp.depthOfFieldBlurLevel = BABYLON.DepthOfFieldEffectBlurLevel.High;
    dp.depthOfField.lensSize = 50; dp.depthOfField.fStop = VIEW.fStop;
    dp.grainEnabled = true; dp.grain.intensity = 3.0; dp.grain.animated = false;
    const ip = scene.imageProcessingConfiguration;
    ip.toneMappingEnabled = true; ip.toneMappingType = BABYLON.ImageProcessingConfiguration.TONEMAPPING_ACES;
    ip.exposure = VIEW.exposure; ip.contrast = VIEW.contrast;
    ip.vignetteEnabled = true; ip.vignetteWeight = 1.6; ip.vignetteStretch = .4; ip.vignetteCameraFov = .7;
    ip.vignetteBlendMode = BABYLON.ImageProcessingConfiguration.VIGNETTEMODE_MULTIPLY;
    // 【対策】Babylon の錯乱円は「シーン単位 × 1000 = mm」。焦点距離を合焦距離の一定比に
    //         すると、寄っても引いてもぼけ量が変わらない。合焦は盛りの手前側の肩
    scene.onBeforeRenderObservable.add(() => {
        if (!dp.depthOfFieldEnabled) return;
        const f = Math.max(8, camera.radius - VIEW.near) * 1000;
        dp.depthOfField.focusDistance = f; dp.depthOfField.focalLength = f * VIEW.bokeh;
    });
    // =================================================================
    // 9b. 材質 : 麺の肌とソースの肌
    // =================================================================
    // 麺の肌: セモリナの粒の細かい凹凸、油の膜の途切れ、ソースの赤い粒
    const skinTex = (() => {
        const W = 1024, H = 128, h = new Float32Array(W * H), A = new Uint8ClampedArray(W * H * 4), O = new Uint8ClampedArray(W * H * 4);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const u = x / W, v = y / H, g = n2p(u * 150, v * 60, 150, 60, 3), l = fbm2p(u * 34, v * 14, 34, 14, 9, 2), f = smooth(0, .7, dots(u * 44, v * 18, 44, 18, 21, -.35, .62)), oil = fbm2p(u * 14, v * 5, 14, 5, 5, 3), i = (y * W + x) * 4;
            h[y * W + x] = .45 * g + 1.1 * l + 1.6 * f;
            px(A, i, .985 - .02 * f, .985 - .075 * f - .05 * l, .985 - .12 * f - .09 * l);
            px(O, i, clamp(.80 + .9 * (oil - .45), .45, 1), clamp(.55 + 1.7 * (.62 - oil) + .5 * f, .25, 1), 0);
        }
        return { bump: TexLab.normal("skinN", W, H, h, 1.15, scene), alb: TexLab.make("skinA", W, H, scene, (d) => d.set(A)), coat: TexLab.make("skinC", W, H, scene, (d) => d.set(O), true) };
    })();
    function wet(m, coat, rough, ior) { m.clearCoat.isEnabled = true; m.clearCoat.intensity = coat; m.clearCoat.roughness = rough; m.clearCoat.indexOfRefraction = ior || 1.45; return m; }
    // 第 3 引数 = GLSL で組む（Glaze の差し込みコードが GLSL なので、WebGPU でもそろえる）
    function pbr(name, rough) { const m = named(new BABYLON.PBRMaterial(name, scene, true), name); m.albedoColor = new BABYLON.Color3(1, 1, 1); m.metallic = 0; m.roughness = rough; return m; }
    function makeNoodleMat(soft) {
        const m = wet(pbr("noodleMat", .46), 1, .24, 1.46);
        m.albedoTexture = skinTex.alb; m.bumpTexture = skinTex.bump; m.bumpTexture.level = .42;
        m.clearCoat.texture = skinTex.coat; m.clearCoat.useRoughnessFromMainTexture = true;
        return glaze(m, { soft, grain: .045, freq: 5, spot: .05, coat: 1 });
    }
    // ソースの肌: 裏ごしされない果肉の粒と、にじんだ油の点
    function sauceMaterial(name, o) {
        const N = 512, h = new Float32Array(N * N), A = new Uint8ClampedArray(N * N * 4), O = new Uint8ClampedArray(N * N * 4);
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
            const u = x / N, v = y / N, g = fbm2p(u * 60, v * 60, 60, 60, 3, 3), d = smooth(0, .7, dots(u * 30, v * 30, 30, 30, 8, -.3, .60)), f = smooth(0, .6, dots(u * 15, v * 15, 15, 15, 12, -.9, .42)), oil = fbm2p(u * 9, v * 9, 9, 9, 5, 3), i = (y * N + x) * 4;
            h[y * N + x] = 1.5 * g + 1.0 * d + .4 * f;
            const c = o.fleck; px(A, i, mix(.98 - .10 * (g - .5), c[0], f * o.flecks), mix(.98 - .26 * (g - .5) - .05 * d, c[1], f * o.flecks), mix(.98 - .30 * (g - .5) - .07 * d, c[2], f * o.flecks));
            px(O, i, clamp(.72 + 1.0 * (oil - .45), .35, 1), clamp(.60 + 1.5 * (.60 - oil) + .3 * g, .25, 1), 0);
        }
        const m = wet(pbr(name, o.rough), o.coat, o.coatRough, 1.45);
        m.albedoTexture = TexLab.make(name + "A", N, N, scene, (d) => d.set(A)); m.bumpTexture = TexLab.normal(name + "N", N, N, h, 1.3, scene); m.bumpTexture.level = o.bump;
        m.clearCoat.texture = TexLab.make(name + "C", N, N, scene, (d) => d.set(O), true); m.clearCoat.useRoughnessFromMainTexture = true;
        // 照りの層にも同じ凹凸を渡す。渡さないと、ざらついたソースの上に平らなガラスが乗る
        // 【対策】DynamicTexture.clone() は永久に ready にならず、メッシュごと描かれなくなる。焼き直す
        m.clearCoat.bumpTexture = TexLab.normal(name + "M", N, N, h, 1.3, scene); m.clearCoat.bumpTexture.level = o.bump * .55;
        return glaze(m, { soft: o.soft });
    }

    function disposeState(st) {
        if (!st) return;
        for (const m of st.meshes) { sg.removeShadowCaster(m); if (m.texs) { for (const t of m.texs) t.dispose(); m.material.dispose(); } m.dispose(); }
    }
    // =================================================================
    // 11. Build : 盛り付けの手順どおりに組み立てる
    // =================================================================
    const cur = { sauce: "kissa", plate: "orange", table: "pastel", top: "kissa", seed: 0x0A9011 };
    let state = null, tableMesh = null, onBuilt = null;
    const live = { gloss: 1 }, noodleMat = makeNoodleMat(.54), ketchupMat = sauceMaterial("ketchupMat", { rough: .42, coat: 1, coatRough: .20, bump: .50, soft: .42, fleck: [.62, .26, .10], flecks: .3 });

    const herbMat = glaze(wet(pbr("herbMat", .62), .35, .30), { soft: .30 }), cheeseMat = glaze(pbr("cheeseMat", .60), { soft: .50 });
    // 切り口の肉: 細かい脂の粒と気泡
    const meatTex = (() => {
        const N = 512, h = new Float32Array(N * N), A = new Uint8ClampedArray(N * N * 4);
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
            const u = x / N, v = y / N, f = smooth(0, .8, dots(u * 40, v * 40, 40, 40, 3, -.2, .60)), p = smooth(0, .5, dots(u * 22, v * 22, 22, 22, 8, -.9, .30)), g = n2p(u * 130, v * 130, 130, 130, 5), l = fbm2p(u * 16, v * 16, 16, 16, 7, 3), i = (y * N + x) * 4;
            h[y * N + x] = .35 * g + .9 * l + .25 * f - 1.1 * p; px(A, i, .94 + .06 * f - .10 * p, .91 + .09 * f - .16 * p + .06 * (l - .5), .88 + .12 * f - .18 * p + .08 * (l - .5));
        }
        return { alb: TexLab.make("meatA", N, N, scene, (d) => d.set(A)), bump: TexLab.normal("meatN", N, N, h, 1.4, scene) };
    })();
    const TOPMAT = {
        skin: glaze(wet(pbr("wienerSkin", .38), 1, .13), { soft: .30, grain: .20, freq: 3.6, spot: .10, coat: .8 }),
        cut: (() => { const m = wet(pbr("wienerCut", .46), .90, .23); m.albedoTexture = meatTex.alb; m.bumpTexture = meatTex.bump; m.bumpTexture.level = .50; return glaze(m, { soft: .46, grain: .16, freq: 4.0, spot: .08, coat: .8 }); })(),
        pepper: glaze(wet(pbr("pepperMat", .34), 1, .10), { soft: .38, grain: .26, freq: 2.5, spot: .12, coat: .8 }),
        onion: glaze(wet(pbr("onionMat", .28), 1, .07), { soft: .85, grain: .15, freq: 2.6, spot: .05, coat: .8 }),
        mush: glaze(wet(pbr("mushMat", .48), .80, .20), { soft: .30, grain: .10, freq: 11, spot: .14 })
    };

    // 盛り付け（重い）と仕上げ（軽い）を分ける。ソースや皿を替えるだけなら盛りは使い回す
    let sim = null;
    function plateUp(key, mark) {
        const R = G.noodleD * .05, rng = new Rng(cur.seed);
        // --- 麺を盛る ---
        const dry = G.noodleD * .1 / 1.45, count = Math.round(G.portion * 1.5 / (Math.PI * dry * dry / 4 * 25 * 1.45));
        const rods = new Rods({ R, seg: Math.max(.34, R * 2.7), mu: .62, muPlate: .40, stick: .12, Lb: 1.15, floor: floorGrad });
        const grab = (f, o) => tongs(rods, rng, Object.assign({ count: Math.round(count * f), len: 29, width: 1.8, uneven: .20, x: 0, z: 0, y0: 16.5, y1: 3.2, speed: .080, turn: 200, orbit: 1.4, yaw: 0 }, o));
        const w = rng.range(0, TAU), sp = rng.next() < .5 ? 1 : -1;
        grab(.44, { x: Math.cos(w) * 1.5, z: Math.sin(w) * 1.2, yaw: w, turn: 210 * sp }); settle(rods, 22, 1);
        grab(.36, { x: -Math.cos(w) * 1.7, z: -Math.sin(w) * 1.3, yaw: w + 1.5, turn: -170 * sp, y1: 3.8 }); settle(rods, 44, 12); mark("麺");
        // --- 具を載せる。そのあと残りの麺がかぶさる ---
        let roof = new Roof(new Weave(rods, R, .2));
        const T = TOPPINGS[cur.top], part = (f) => { const q = Object.assign({}, T); for (const k of ["wiener", "pepper", "ring", "onion", "mush"]) q[k] = f(T[k]); return q; }, low = part((n) => Math.ceil(n * .62));
        const tops = layoutToppings(roof, low, cur.seed), used = tops.used;
        rods.solids(tops.solids); settle(rods, 16, 1);
        const held = rods.n; for (let i = 0; i < held; i++) rods.W[i] = 0;       // 下の山は止めておき、かぶさる麺だけを動かす
        grab(.11, { x: Math.cos(w + 2) * 2.2, z: Math.sin(w + 2) * 2.0, yaw: w + .7, turn: 90 * sp, y1: roof.soft(Math.cos(w + 2) * 2.2, Math.sin(w + 2) * 2) + .5, width: 1.0, orbit: 1.8 });
        grab(.09, { x: Math.cos(w + 4.4) * 2.0, z: Math.sin(w + 4.4) * 2.2, yaw: w + 2.3, turn: -110 * sp, y1: roof.soft(Math.cos(w + 4.4) * 2, Math.sin(w + 4.4) * 2.2) + .5, width: .9, orbit: 1.8 });
        for (let i = 0; i < held; i++) rods.W[i] = 1;
        settle(rods, 34, 8);
        // 最後に残りの具。炒めた具は混ざって、いくつかは必ず一番上に出る
        roof = new Roof(new Weave(rods, R, .2));
        const hi = layoutToppings(roof, part((n) => n - Math.ceil(n * .62)), cur.seed + 77, used);
        for (const k of ["solids", "build", "pts"]) tops[k].push(...hi[k]);
        rods.solids(tops.solids); settle(rods, 22, 26); mark("かぶせる");
        let F = null;
        if (G.fork) {
            roof = new Roof(new Weave(rods, R, .2));
            F = forkPose(Math.min(6, roof.soft(1.6, -1)), rng);
            const n0 = rods.n, tw = twirl(rods, F, roof, rng, R);
            for (let i = 0; i < n0; i++) rods.W[i] = 0;                     // 下の盛りはもう動かさない
            const g = rods.gh2; rods.gh2 = 1e-7; rods.Lb = 40; rods.damp = .6; rods.run(24, 6, .1); rods.gh2 = g; rods.Lb = 1.15;
            for (const q of tw) for (let i = 0; i < q.n0 - 2; i++) rods.W[q.s.off + i] = 0;
            settle(rods, 90, 24); rods.W.fill(1); mark("フォーク");
        }
        const W = new Weave(rods, R, .15);
        return { key, rods, tops, F, W, roof: new Roof(W) };
    }
    function build() {
        const t0 = performance.now(), lap = {}; let tl = t0; const mark = (k) => { const n = performance.now(); lap[k] = (lap[k] || 0) + Math.round(n - tl); tl = n; };
        const S = SAUCE[cur.sauce], R = G.noodleD * .05, st = { meshes: [], lap }, key = [cur.seed, cur.top, G.noodleD, G.portion, G.heap, G.fork].join();
        if (!sim || sim.key !== key) sim = plateUp(key, mark);
        const { rods, tops, F, W, roof } = sim;
        // --- 光の回り込み ---
        const base = lin3(mix3(S.base, S.thick, .15));
        const glow = new Glow(.30, 10.8, 13.5, floorAt, (x, z) => lin3(PLATES[cur.plate].albedo));
        for (let i = 0; i < W.n; i++) glow.splat(W.X[i * 3], W.X[i * 3 + 1], W.X[i * 3 + 2], 2 * R * W.ds * .785, base);
        for (const [p, a, c] of tops.pts) glow.splat(p[0], p[1], p[2], a, lin3(c));
        glow.solve(); mark("光");
        // --- 皿 ---
        const edge = (x, z) => { let m = 0; for (let a = 0; a < 8; a++) m = Math.max(m, roof.over(x + Math.cos(a * .785) * .45, z + Math.sin(a * .785) * .45)); return m; };
        const ketchup = lin3([.93, .50, .20]);
        const plate = buildPlate(scene, PLATES[cur.plate], glow, (x, z, c, rough) => {
            // ソースの跡: 盛りの裾のにじみと、混ぜたときに飛んだ点。白い釉が透けるので乗算
            const r = Math.hypot(x, z); if (r > 11) return null;
            const near = r < 9.6 ? smooth(.02, .35, edge(x, z)) : 0, n = near > 0 || r > 6 ? blot(x * .55, z * .55, 33, 4) : 0, sm = clamp(near * (.10 + 2.0 * (n - .40)) + smooth(.66, .78, n) * smooth(9.6, 7.4, r) * .45, 0, 1);
            const dot = smooth(0, .25, dots(x * .9 + 40, z * .9 + 40, 97, 97, 7, -.28, .13)) * smooth(10.6, 8, r), k = Math.max(sm * .75, dot * .85);
            if (k <= .004) return null;
            for (let q = 0; q < 3; q++) c[q] *= mix(1, ketchup[q], k);
            return mix(rough, .06, k);
        });
        st.meshes.push(plate); mark("皿");
        // --- 具 ---
        const geo = { skin: new Geo(), cut: new Geo(), pepper: new Geo(), onion: new Geo(), mush: new Geo() }, D = new Float64Array(64);
        for (const f of tops.build) f(geo);
        for (const k in geo) if (geo[k].nv) {
            const g = geo[k], m = g.mesh(k, scene, null), P = m.getVerticesData("position"), N = m.getVerticesData("normal"), a = bakeGlow(glow, P, N);
            for (let i = 0; i < P.length / 3; i++) { const s = noodleShade(W, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], D); for (let c = 0; c < 4; c++) a[i * 4 + c] *= s; }
            m.setVerticesData("gi", a, false, 4); m.material = TOPMAT[k]; st.meshes.push(m);
        }
        mark("具");
        // --- 谷に残ったケチャップ。麺の稜線は出したまま、溝と具の際だけを埋める ---
        const kt = lin3(mix3(S.base, S.thick, .72)), kd = lin3([S.thick[0] * .90, S.thick[1] * .92, S.thick[2] * .9]), kb = lin3(S.base), hTop = roof.soft(0, 0) + 2;
        const sauce = buildSauce(scene, W, glow, {
            box: [-7.6, PLATE.wellY, -7.6, 7.6, Math.min(F ? F.C[1] - 3 : 9, hTop), 7.6], h: .095, k: .055, rough: .05, near: (x, y, z) => rods.near(x, y, z),
            coat: (x, y, z) => { const top = roof.soft(x, z) - y; if (top > 1.4) return -1; return -.100 + S.clump * smooth(.46, .74, n3(x * .85 + 3, y * .85, z * .85, 51)) + .05 * (n3(x * 2.4, y * 2.4, z * 2.4, 53) - .5); },
            color: (x, y, z, n, t) => { const f = fbm3(x * 1.2, y * 1.2, z * 1.2, 31, 2), a = clamp(t / .13 + .9 * (f - .5), 0, 1); return a < .5 ? mix3(kb, kt, .35 + a * 1.3) : mix3(kt, kd, (a - .5) * 1.6); }
        });
        if (sauce) { ketchupMat.clearCoat.intensity = S.gloss * live.gloss; sauce.material = ketchupMat; st.meshes.push(sauce); }
        mark("ソース");
        // --- 麺の表面 ---
        const pale = lin3(S.pale), mid = lin3(S.base), thick = lin3(S.thick), char = lin3(S.char);
        const noodles = buildNoodles(scene, W, glow, {
            sides: 10, fill: .026, maxFill: .13, near: (x, y, z) => rods.near(x, y, z),
            film: (x, y, z) => .020 * smooth(.42, .80, n3(x * 1.9, y * 1.9, z * 1.9, 5)),
            color: (c, o) => {
                const n = fbm3(c.x * .50, c.y * .50, c.z * .50, 11, 2), d = n3(c.x * 2.4, c.y * 2.4, c.z * 2.4, 17);
                let f = clamp(S.cover + (n - .5) * S.vary + (d - .5) * .35 + c.fill * .35 + (1 - c.ao) * .30 + c.run.tone * .10 - .10 * c.ny, 0, 1);
                const a = f < .5 ? pale : mid, b = f < .5 ? mid : thick, t = f < .5 ? f * 2 : (f - .5) * 2;
                for (let q = 0; q < 3; q++) o[q] = mix(a[q], b[q], t);
                if (S.char_) { const h = smooth(.66, .82, n3(c.x * 1.3 + 7, c.y * 1.3, c.z * 1.3, 23)) * S.char_; for (let q = 0; q < 3; q++) o[q] = mix(o[q], char[q], h); }
            }
        });
        noodles.material = noodleMat; noodleMat.clearCoat.intensity = S.gloss * live.gloss; st.meshes.push(noodles); mark("麺の表面");
        if (F) st.meshes.push(buildFork(scene, F, { col: [.80, .80, .79], rough: .16 }, glow));
        // --- 振りかける物 ---
        if (G.cheese || G.parsley) {
            const T = Object.create(roof); T.H = roof.H.slice(); for (const m of st.meshes) if (m.name in geo || m.name === "sauce") { const P = m.getVerticesData("position"); for (let i = 0; i < P.length; i += 3) T.put([P[i], P[i + 1], P[i + 2]]); }
            const top = (x, z) => T.top(x, z), at = (r) => { const a = r.range(0, TAU), q = Math.pow(r.next(), .60) * 6 * (r.next() < .06 ? 1.4 : 1); return [Math.cos(a) * q, Math.sin(a) * q]; }, add = (m, mat) => { if (m) { m.material = mat; st.meshes.push(m); } };
            if (G.cheese) add(sprinkle(scene, "cheese", glow, { n: 1500, size: [.05, .13], kind: "curl", tilt: .6, col: [[.955, .910, .770], [.940, .880, .700]], at, top }, cur.seed + 13), cheeseMat);
            if (G.parsley) add(sprinkle(scene, "parsley", glow, { n: 620, size: [.09, .19], kind: "leaf", tilt: .55, col: [[.16, .30, .06], [.22, .38, .08], [.11, .22, .05], [.30, .44, .12]], at, top }, cur.seed + 9), herbMat);
        }
        for (const m of st.meshes) sg.addShadowCaster(m);
        wakeShadow();
        st.ms = Math.round(performance.now() - t0); st.count = rods.strands.length; st.len = rods.n * rods.L;
        disposeState(state); state = st; if (onBuilt) onBuilt(st);
        return st;
    }
    function setTable() { if (tableMesh) { for (const t of tableMesh.texs) t.dispose(); tableMesh.material.dispose(); tableMesh.dispose(); } tableMesh = buildTable(scene, TABLES[cur.table]); }
    setTable(); build();
    // =================================================================
    // 11b. 湯気
    // =================================================================
    // 【対策】丸いぼかしの粒を加算で重ねると、光る玉（ホタル）になる。湯気は光らない。
    //         縦に裂けたむらのある薄い布を、ごく低い濃さで通常合成する
    const steamTex = TexLab.make("steam", 128, 128, scene, (d, w, h) => {
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const u = x / w * 2 - 1, v = y / h * 2 - 1, r = Math.hypot(u, v * .85), n = fbm2(x / w * 5, y / h * 2.2, 42, 3), a = smooth(1, .1, r) * smooth(.36, .78, n) * .95, i = (y * w + x) * 4;
            d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = a * 255;
        }
    }, false, true, true);
    steamTex.hasAlpha = true;
    const steam = new BABYLON.ParticleSystem("steam", 120, scene);
    steam.particleTexture = steamTex; steam.blendMode = BABYLON.ParticleSystem.BLENDMODE_STANDARD;
    steam.emitter = new V3(0, 3.4, 0); steam.minEmitBox = new V3(-3.6, 0, .2); steam.maxEmitBox = new V3(3.6, .5, 3.6);
    steam.color1 = new BABYLON.Color4(1, 1, 1, .055); steam.color2 = new BABYLON.Color4(1, .99, .97, .028); steam.colorDead = new BABYLON.Color4(1, 1, 1, 0);
    steam.minSize = 2.6; steam.maxSize = 7.5; steam.minScaleY = 1.2; steam.maxScaleY = 2.0; steam.minLifeTime = 1.6; steam.maxLifeTime = 3.4; steam.emitRate = 24;
    steam.gravity = new V3(.2, 2.4, 0); steam.direction1 = new V3(-.6, 3.0, -.4); steam.direction2 = new V3(.8, 4.6, .5);
    steam.minAngularSpeed = -.4; steam.maxAngularSpeed = .4; steam.minEmitPower = .5; steam.maxEmitPower = 1.4; steam.updateSpeed = .012; steam.preWarmCycles = 120; steam.preWarmStepOffset = 2;
    steam.start();
    // =================================================================
    // 12. GUI
    // =================================================================
    // 【対策】全画面 GUI に Bloom や被写界深度が乗らないよう、applyPostProcess = false で
    //         後処理の外へ出す。GUI 専用カメラに分けると Inspector の選択やピックが壊れる
    const ui = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI("ui", true, scene);
    if (ui.layer) ui.layer.applyPostProcess = false;
    const narrow = engine.getRenderWidth() / (window.devicePixelRatio || 1) < 760;
    ui.idealWidth = narrow ? 440 : 1400; ui.renderAtIdealSize = true;
    const COL = { idle: "#2c2723", active: "#a5482a", edge: "#4b443c", text: "#f5ece0", sub: "#aca295", accent: "#f2b07a" }, UC = BABYLON.GUI.Control;
    const card = new BABYLON.GUI.Rectangle("card"); card.width = "262px"; card.height = "88%"; card.cornerRadius = 10; card.thickness = 1; card.color = COL.edge; card.background = "rgba(18,16,14,0.84)";
    card.horizontalAlignment = UC.HORIZONTAL_ALIGNMENT_LEFT; card.verticalAlignment = UC.VERTICAL_ALIGNMENT_TOP; card.left = "16px"; card.top = "58px"; card.isVisible = !narrow; ui.addControl(card);
    const sv = new BABYLON.GUI.ScrollViewer("sv"); sv.thickness = 0; sv.barSize = 10; sv.barColor = COL.edge; sv.barBackground = "rgba(0,0,0,0)"; sv.wheelPrecision = .02; sv.color = "rgba(0,0,0,0)"; card.addControl(sv);
    const panel = new BABYLON.GUI.StackPanel("panel"); panel.width = "246px"; panel.isVertical = true; panel.paddingTop = "12px"; panel.paddingBottom = "16px"; sv.addControl(panel);
    const put = (c) => { c.paddingLeft = "14px"; panel.addControl(c); return c; };        // ScrollViewer の中では親の余白が効かない
    const fold = BABYLON.GUI.Button.CreateSimpleButton("fold", "☰"); fold.width = "38px"; fold.height = "34px"; fold.left = "16px"; fold.top = "16px"; fold.color = COL.text; fold.background = "rgba(18,16,14,0.84)"; fold.cornerRadius = 8; fold.thickness = 1; fold.fontSize = 17;
    fold.horizontalAlignment = UC.HORIZONTAL_ALIGNMENT_LEFT; fold.verticalAlignment = UC.VERTICAL_ALIGNMENT_TOP; fold.onPointerUpObservable.add(() => { card.isVisible = !card.isVisible; }); ui.addControl(fold);
    const wait = new BABYLON.GUI.TextBlock("wait", "盛り付けています…"); wait.color = COL.text; wait.fontSize = 22; wait.outlineColor = "rgba(0,0,0,.6)"; wait.outlineWidth = 4; wait.top = "-38%"; wait.isVisible = false; wait.isHitTestVisible = false; ui.addControl(wait);
    // 作り直しは重い。先に文字を描いてから取りかかり、押し重ねは最後の 1 回だけにする
    let busy = false, again = false;
    function cook() {
        if (busy) { again = true; return; }
        busy = true; wait.isVisible = true; let n = 0;
        const ob = scene.onAfterRenderObservable.add(() => {
            if (++n < 3) return; scene.onAfterRenderObservable.remove(ob);
            setTimeout(() => { try { build(); } finally { busy = false; wait.isVisible = false; if (again) { again = false; cook(); } } }, 0);
        });
    }
    function addLabel(text, size, color, height) { const t = new BABYLON.GUI.TextBlock(); t.text = text; t.height = height || "22px"; t.color = color || COL.text; t.fontSize = size || 13; t.textHorizontalAlignment = UC.HORIZONTAL_ALIGNMENT_LEFT; t.textWrapping = true; return put(t); }
    function addButton(name, text, fn) { const b = BABYLON.GUI.Button.CreateSimpleButton(name, text); b.height = "31px"; b.paddingBottom = "5px"; b.color = COL.text; b.background = COL.idle; b.cornerRadius = 6; b.thickness = 0; b.fontSize = 13; b.onPointerUpObservable.add(fn); return put(b); }
    // onCommit を渡すと、指を離したときだけ作り直す
    function addSlider(label, min, max, v0, fmt, onChange, onCommit) {
        const lb = addLabel(label + "  " + fmt(v0), 13, COL.accent), s = new BABYLON.GUI.Slider(label); s.minimum = min; s.maximum = max; s.value = v0; s.height = "26px"; s.paddingBottom = "8px"; s.barOffset = "6px"; s.thumbWidth = "14px"; s.isThumbCircle = true; s.color = COL.accent; s.background = "#5b5147"; s.thumbColor = COL.text; s.borderColor = "transparent";
        s.onValueChangedObservable.add((v) => { lb.text = label + "  " + fmt(v); if (onChange) onChange(v); }); if (onCommit) s.onPointerUpObservable.add(() => onCommit(s.value)); return put(s);
    }
    function addToggle(name, label, get, set) { const b = addButton(name, "", () => { set(!get()); paint(); }), paint = () => { b.textBlock.text = label + ": " + (get() ? "ON" : "OFF"); b.background = get() ? COL.active : COL.idle; }; paint(); return b; }
    const groups = [];
    function addGroup(title, table, get, set) { addLabel(title, 13, COL.accent); const bt = {}; for (const k in table) bt[k] = addButton(title + "_" + k, table[k].label, () => { set(k); paintAll(); }); groups.push(() => { for (const k in bt) bt[k].background = k === get() ? COL.active : COL.idle; }); }
    function paintAll() { for (const g of groups) g(); }
    const gap = () => addLabel("", 6, COL.sub, "8px"), f2 = (v) => v.toFixed(2), f1 = (v) => v.toFixed(1), f0 = (v) => v.toFixed(0);
    function addCommon() {
        addSlider("照り ×", 0, 1.6, live.gloss, f2, (v) => { live.gloss = v; setGloss(); });
        addSlider("窓からの光 ×", 0, 1.6, 1, f2, (v) => { KEY.live = v; key.intensity = KEY.E * v; });
        addSlider("環境光 ×", .1, 1.8, scene.environmentIntensity, f2, (v) => { scene.environmentIntensity = v; });
        addToggle("steam", "湯気", () => steam.isStarted(), (v) => { if (v) steam.start(); else steam.stop(); });
        addToggle("rot", "自動回転", () => camera.useAutoRotationBehavior, (v) => { camera.useAutoRotationBehavior = v; if (camera.autoRotationBehavior) camera.autoRotationBehavior.idleRotationSpeed = .08; });
        gap();
        addToggle("dof", "被写界深度", () => dp.depthOfFieldEnabled, (v) => { dp.depthOfFieldEnabled = v; });
        addSlider("ぼけ量", .01, .20, VIEW.bokeh, f2, (v) => { VIEW.bokeh = v; });
        addSlider("F値", 1.2, 11, VIEW.fStop, f1, (v) => { dp.depthOfField.fStop = v; });
        const info = addLabel("", 12, COL.sub, "76px");
        onBuilt = (st) => { let t = 0; for (const m of st.meshes) t += m.tris || 0; info.text = "麺 " + st.count + " 本 / " + t.toLocaleString() + " tri\n構築 " + st.ms + " ms\nseed: " + cur.seed; steam.emitter.y = sim.roof.soft(0, 0) - .4; };
        onBuilt(state); paintAll();
    }
    function reseed() { cur.seed = (Math.imul(cur.seed, 1664525) + 1013904223) >>> 0; cook(); }
    const setGloss = () => { noodleMat.clearCoat.intensity = ketchupMat.clearCoat.intensity = SAUCE[cur.sauce].gloss * live.gloss; for (const k in TOPMAT) TOPMAT[k].clearCoat.intensity = (k === "mush" ? .8 : 1) * live.gloss; };
    addLabel("NAPOLITAN / ナポリタン", 11, COL.sub, "30px");
    addGroup("ソース", SAUCE, () => cur.sauce, (k) => { cur.sauce = k; cook(); });
    addGroup("具", TOPPINGS, () => cur.top, (k) => { cur.top = k; cook(); });
    addGroup("皿", PLATES, () => cur.plate, (k) => { cur.plate = k; cook(); });
    addGroup("テーブル", TABLES, () => cur.table, (k) => { cur.table = k; setTable(); });
    gap(); addButton("reseed", "盛り直す", reseed);
    addToggle("fork", "フォークで巻く", () => G.fork, (v) => { G.fork = v; cook(); });
    addToggle("cheese", "粉チーズ", () => G.cheese, (v) => { G.cheese = v; cook(); });
    addToggle("parsley", "パセリ", () => G.parsley, (v) => { G.parsley = v; cook(); });
    gap();
    addSlider("麺の量（乾麺 g）", 60, 160, G.portion, f0, null, (v) => { G.portion = Math.round(v); cook(); });
    addSlider("麺の太さ [mm]", 2.2, 3.6, G.noodleD, f1, null, (v) => { G.noodleD = v; cook(); });
    addSlider("盛りの高さ ×", .5, 2.2, G.heap, f2, null, (v) => { G.heap = v; cook(); });
    addCommon();
    console.log("[Napolitan] " + BUILD, JSON.stringify(state.lap), "計", state.ms, "ms / 麺", state.count, "本");
    engine.hideLoadingUI();
    return scene;
};

export default createScene;
