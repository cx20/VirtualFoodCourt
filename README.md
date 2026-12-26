# たべもののつくりかた（VirtualFoodCourt）

コードで料理をつくる技術ノート — [Babylon.js](https://www.babylonjs.com/) による手続き的モデリングの学習サイト。

3Dモデルファイルも写真も **1枚も読み込みません**。点の座標を計算で並べ、焼き色をその場で1ピクセルずつ描き、
たれの濃さを「厚み × 吸収係数」から解く。そうやって作った料理 33 本のサンプルと、
それを中学生・高校生向けにほどいた全 20 章の解説で構成しています。

必要な数学は sin・cos、座標、比例、指数関数（`exp`）、それに少しのベクトル（内積・外積）。
高校1年までの内容でだいたい追えます。

姉妹編に **[やさいのつくりかた（VirtualVegetablePlant）](https://github.com/cx20/VirtualVegetablePlant)** があります。
第I部（01〜11章）はほぼ共通の内容なので、どちらから読んでもかまいません。
料理でしか出てこない話は第II部（12〜15章）と第III部（16〜19章）にまとめてあります。

お菓子は別腹です。クッキー・チョコレート・団子・ドーナツなど甘いもの 9 本は、姉妹編
**[おかしのつくりかた（VirtualSweetsFactory）](https://github.com/cx20/VirtualSweetsFactory)** に移しました。
たれを厚みから解く話と、やわらかい物が触れ合って潰れる話も、そちらの第II部にあります。

3 つの関係は [姉妹リポジトリ](#姉妹リポジトリ) にまとめてあります。

---

## 作った料理

ぜんぶコードだけで作っています（画像は `tools/shoot.js` でサンプルを実際に動かして撮ったもの）。
画像を押すとサイト上でその場で動き、名前を押すとソースが開きます。

<table>
  <tr>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=トースト.js"><img src="assets/thumbs/トースト.jpg" alt="トースト" width="160"></a><br><a href="samples/トースト.js">トースト</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=エッグトースト.js"><img src="assets/thumbs/エッグトースト.jpg" alt="エッグトースト" width="160"></a><br><a href="samples/エッグトースト.js">エッグトースト</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=フランスパン.js"><img src="assets/thumbs/フランスパン.jpg" alt="フランスパン" width="160"></a><br><a href="samples/フランスパン.js">フランスパン</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=ハンバーガー.js"><img src="assets/thumbs/ハンバーガー.jpg" alt="ハンバーガー" width="160"></a><br><a href="samples/ハンバーガー.js">ハンバーガー</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=たこ焼き.js"><img src="assets/thumbs/たこ焼き.jpg" alt="たこ焼き" width="160"></a><br><a href="samples/たこ焼き.js">たこ焼き</a></td>
  </tr>
  <tr>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=餃子.js"><img src="assets/thumbs/餃子.jpg" alt="餃子" width="160"></a><br><a href="samples/餃子.js">餃子</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=唐揚げ.js"><img src="assets/thumbs/唐揚げ.jpg" alt="唐揚げ" width="160"></a><br><a href="samples/唐揚げ.js">唐揚げ</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=とんかつ.js"><img src="assets/thumbs/とんかつ.jpg" alt="とんかつ" width="160"></a><br><a href="samples/とんかつ.js">とんかつ</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=エビフライ.js"><img src="assets/thumbs/エビフライ.jpg" alt="エビフライ" width="160"></a><br><a href="samples/エビフライ.js">エビフライ</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=コロッケ.js"><img src="assets/thumbs/コロッケ.jpg" alt="コロッケ" width="160"></a><br><a href="samples/コロッケ.js">コロッケ</a></td>
  </tr>
  <tr>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=天ぷら.js"><img src="assets/thumbs/天ぷら.jpg" alt="天ぷら" width="160"></a><br><a href="samples/天ぷら.js">天ぷら</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=ウィンナー.js"><img src="assets/thumbs/ウィンナー.jpg" alt="ウィンナー" width="160"></a><br><a href="samples/ウィンナー.js">ウィンナー</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=生姜焼き.js"><img src="assets/thumbs/生姜焼き.jpg" alt="生姜焼き" width="160"></a><br><a href="samples/生姜焼き.js">生姜焼き</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=焼き魚（サンマ）.js"><img src="assets/thumbs/焼き魚（サンマ）.jpg" alt="焼き魚（サンマ）" width="160"></a><br><a href="samples/焼き魚（サンマ）.js">焼き魚（サンマ）</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=焼き魚（鮭）.js"><img src="assets/thumbs/焼き魚（鮭）.jpg" alt="焼き魚（鮭）" width="160"></a><br><a href="samples/焼き魚（鮭）.js">焼き魚（鮭）</a></td>
  </tr>
  <tr>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=ご飯.js"><img src="assets/thumbs/ご飯.jpg" alt="ご飯" width="160"></a><br><a href="samples/ご飯.js">ご飯</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=お寿司.js"><img src="assets/thumbs/お寿司.jpg" alt="お寿司" width="160"></a><br><a href="samples/お寿司.js">お寿司</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=チャーハン.js"><img src="assets/thumbs/チャーハン.jpg" alt="チャーハン" width="160"></a><br><a href="samples/チャーハン.js">チャーハン</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=カレー.js"><img src="assets/thumbs/カレー.jpg" alt="カレー" width="160"></a><br><a href="samples/カレー.js">カレー</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=牛丼.js"><img src="assets/thumbs/牛丼.jpg" alt="牛丼" width="160"></a><br><a href="samples/牛丼.js">牛丼</a></td>
  </tr>
  <tr>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=お味噌汁.js"><img src="assets/thumbs/お味噌汁.jpg" alt="お味噌汁" width="160"></a><br><a href="samples/お味噌汁.js">お味噌汁</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=おでん.js"><img src="assets/thumbs/おでん.jpg" alt="おでん" width="160"></a><br><a href="samples/おでん.js">おでん</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=肉じゃが.js"><img src="assets/thumbs/肉じゃが.jpg" alt="肉じゃが" width="160"></a><br><a href="samples/肉じゃが.js">肉じゃが</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=うどん.js"><img src="assets/thumbs/うどん.jpg" alt="うどん" width="160"></a><br><a href="samples/うどん.js">うどん</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=そば.js"><img src="assets/thumbs/そば.jpg" alt="そば" width="160"></a><br><a href="samples/そば.js">そば</a></td>
  </tr>
  <tr>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=ラーメン.js"><img src="assets/thumbs/ラーメン.jpg" alt="ラーメン" width="160"></a><br><a href="samples/ラーメン.js">ラーメン</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=スパゲッティ（ナポリタン）.js"><img src="assets/thumbs/スパゲッティ（ナポリタン）.jpg" alt="スパゲッティ（ナポリタン）" width="160"></a><br><a href="samples/スパゲッティ（ナポリタン）.js">スパゲッティ（ナポリタン）</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=スパゲッティ（トマトソース）.js"><img src="assets/thumbs/スパゲッティ（トマトソース）.jpg" alt="スパゲッティ（トマトソース）" width="160"></a><br><a href="samples/スパゲッティ（トマトソース）.js">スパゲッティ（トマトソース）</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=スパゲッティ（カルボナーラ）.js"><img src="assets/thumbs/スパゲッティ（カルボナーラ）.jpg" alt="スパゲッティ（カルボナーラ）" width="160"></a><br><a href="samples/スパゲッティ（カルボナーラ）.js">スパゲッティ（カルボナーラ）</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=焼きそば.js"><img src="assets/thumbs/焼きそば.jpg" alt="焼きそば" width="160"></a><br><a href="samples/焼きそば.js">焼きそば</a></td>
  </tr>
  <tr>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=おにぎり.js"><img src="assets/thumbs/おにぎり.jpg" alt="おにぎり" width="160"></a><br><a href="samples/おにぎり.js">おにぎり</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=だし巻き卵.js"><img src="assets/thumbs/だし巻き卵.jpg" alt="だし巻き卵" width="160"></a><br><a href="samples/だし巻き卵.js">だし巻き卵</a></td>
    <td align="center" width="20%"><a href="https://cx20.github.io/VirtualFoodCourt/play.html?f=照り焼きチキン.js"><img src="assets/thumbs/照り焼きチキン.jpg" alt="照り焼きチキン" width="160"></a><br><a href="samples/照り焼きチキン.js">照り焼きチキン</a></td>
  </tr>
</table>

---

## まず動かす

サンプルは [Babylon.js Playground](https://playground.babylonjs.com/) 用の形になっています。
インストールは何も要りません。

1. [playground.babylonjs.com](https://playground.babylonjs.com/) を開く
2. 左側のコードを全部消す（`Ctrl`+`A` → `Delete`）
3. [samples/トースト.js](samples/トースト.js) の中身を全部コピーして貼る
4. **Run**（`Alt`+`Enter`）

数秒〜十数秒待つと、皿の上にトーストが出てきます。詳しくは `start.html`（00 まず動かしてみる）を参照してください。

サイト内の `zukan.html`（図鑑）からは、Playground へ行かずにその場でサンプルを実行することもできます。

## ローカルで開く

`file://` でも一応動きますが、ソースビューアとサンプル実行は `assets/src/` の複製（ビルド生成物）に頼る形になります。
HTTP で開くのが確実です。

```sh
cd VirtualFoodCourt
node tools/build.js          # HTML 全ページと assets/src/ を生成
npx serve .                  # 任意の静的サーバでよい
```

---

## ディレクトリ構成

```
.
├── index.html               目次（トップページ）
├── start.html               00 まず動かしてみる
├── ch01.html … ch19.html    第I部（01〜11）／第II部（12〜15）／第III部（16〜19）の解説ページ
├── zukan.html               図鑑（33本の一覧。サムネイルから実行できる）
├── view.html                ソースビューア
├── play.html                サンプルをその場で実行するページ
├── terms.html               用語集
├── LICENSE                  MIT License
│
├── samples/                 ★ サンプル 33 本（Babylon.js Playground 用の .js）
│
├── assets/
│   ├── site.css             サイト全体のスタイル          （手書き）
│   ├── labs.js              各章の「その場で動かせる実験」（手書き）
│   ├── play.js              play.html の実行エンジン      （手書き）
│   ├── src/                 samples/*.js のビューア用複製（生成物・.gitignore 済み）
│   └── thumbs/              図鑑のサムネイル（*.jpg / index.json / thumbs.js）
│
└── tools/
    ├── build.js             HTML 全ページと assets/src/ を生成
    ├── pages-1.js           第I部（00〜11章）の本文
    ├── pages-2.js           第II部（12〜15章）の本文
    ├── pages-3.js           第III部（16〜19章）の本文
    ├── shoot.js             サンプルを実際に動かしてサムネイルを撮影
    └── verify-play.js       play.html で 33 本が本当に動くかの確認
```

> **注意**: ルートの `*.html` は `tools/build.js` が**まるごと上書き**します。
> 文章を直すときは HTML ではなく `tools/pages-1.js` / `tools/pages-2.js` / `tools/pages-3.js`（本文）と
> `tools/build.js`（目次・図鑑・ソース・用語集の枠組み）を編集してください。

### 直す場所の早見表

| 直したいもの | 直す場所 |
| --- | --- |
| 章の本文（00〜11） | `tools/pages-1.js` |
| 章の本文（12〜15） | `tools/pages-2.js` |
| 章の本文（16〜19） | `tools/pages-3.js` |
| 目次・図鑑・ソース・用語集の枠組み、ナビ、用語の表 | `tools/build.js` |
| 見た目（色・レイアウト） | `assets/site.css` |
| 各章の実験、図鑑のファイル一覧、ソースビューア | `assets/labs.js` |
| サンプル実行ページの挙動 | `assets/play.js` |

### 色について

`assets/site.css` の顔料（`--p-kitsune` など）は、すべて**サンプルのコードに実際に書かれている値**を
sRGB 0-1 → 16進に直したものです。出典をコメントに残してあります。

```css
--p-kitsune:#E09B53;  /* トースト.js CBR2 [0.878,0.608,0.325] きつね色 */
--p-sauce:#58250E;    /* たこ焼き.js saucePool [0.345,0.145,0.055] ソースのたまり */
```

新しい色を足すときも、どこかの `samples/*.js` から拾ってください。

---

## サンプル 33 本

`samples/` 以下。同じ枠組みで書かれていますが、担当する「難所」が 1 本ずつ違います。
最初の 14 本に、定食屋・麺屋・洋食屋の料理が加わりました。甘いものは姉妹編
[おかしのつくりかた](https://github.com/cx20/VirtualSweetsFactory) にあります。

### パン・粉もの

| ファイル | そこでしか出てこない技術 |
| --- | --- |
| [トースト.js](samples/トースト.js) | 輪郭を SDF で作り、す（気泡）を彫り、焼き色を塗る。構造がいちばん素直 |
| [エッグトースト.js](samples/エッグトースト.js) | トースト.js との差分。くぼみ・卵・焼き分けの3点だけで別の料理になる |
| [フランスパン.js](samples/フランスパン.js) | 1本の「場」から形とテクスチャの両方を引く。ノイズはワールド座標で引いて継ぎ目を消す |
| [ハンバーガー.js](samples/ハンバーガー.js) | 積み順どおりに物理で落とす。当たり判定は代理形状、見た目は子として吊る |
| [たこ焼き.js](samples/たこ焼き.js) | 焼き色が形と相関する話の本命。ソースは実体、青のりは板ポリゴン、物理は使わない |
| [餃子.js](samples/餃子.js) | 底面から何 cm まで焼き色が回るか（reach）と、焼き面の網目 |

### 揚げ物

| ファイル | そこでしか出てこない技術 |
| --- | --- |
| [唐揚げ.js](samples/唐揚げ.js) | 衣の粒立ちと、揚げ色の頂点カラー焼き込み。山積みは Havok で1個ずつ落として解決 |
| [とんかつ.js](samples/とんかつ.js) | パン粉は粒ではなく薄い板。断面の4層。扇の並べ方は式で解いてから Havok で仕上げる |
| [エビフライ.js](samples/エビフライ.js) | 参考写真から測ったパン粉の5色。Havok で1本ずつ落としてキャベツに寄りかからせる |
| [コロッケ.js](samples/コロッケ.js) | エビフライのパン粉を流用。小判型と割った断面を同じ関数で作る |
| [天ぷら.js](samples/天ぷら.js) | 衣の厚みと「花」。厚い所ほど白く、パン粉とは揚げ色の向きが逆 |

### 肉・魚・卵

| ファイル | そこでしか出てこない技術 |
| --- | --- |
| [ウィンナー.js](samples/ウィンナー.js) | 弓なりの掃引と、端の結び目のひだ。当たり判定を凸包からカプセル列へ直した記録つき |
| [生姜焼き.js](samples/生姜焼き.js) | しわの寄った薄切り肉に厚みを付け、たれの膜を Beer–Lambert で焼く |
| [焼き魚（サンマ）.js](samples/焼き魚（サンマ）.js) | 実写に寄せた10項目の修正がそのまま残る。銀は metallic ではなく虹彩（薄膜干渉） |
| [焼き魚（鮭）.js](samples/焼き魚（鮭）.js) | 切り身。筋節の場を作って断面に出す。皮まで含めて1メッシュ |
| [照り焼きチキン.js](samples/照り焼きチキン.js) | 水ぶくれの谷にたれを溜め、皮・側面・切り口で照りと焼き色を描き分ける |
| [だし巻き卵.js](samples/だし巻き卵.js) | 巻いた断面の渦と長い空洞。だしの艶、鍋の焼き目、巻きすの痕を作り分ける |

### ご飯もの

| ファイル | そこでしか出てこない技術 |
| --- | --- |
| [ご飯.js](samples/ご飯.js) | 約1400粒を1粒ずつ置く。粒間の暗がりを配置時に焼き込む。白が灰色に見える原因は照明比 |
| [お寿司.js](samples/お寿司.js) | ご飯.js の続き。ネタは表面ではなく包丁の切り口。霜降りは色ではなく実体 |
| [おにぎり.js](samples/おにぎり.js) | ご飯.js・お寿司.js の米粒を流用。ふくらんだ角丸三角形と、米に沿う海苔を作る |
| [チャーハン.js](samples/チャーハン.js) | 粒ごとの色の分散・向きの乱れ・粒間の隙間。黄色く塗った白飯にしない |
| [カレー.js](samples/カレー.js) | ルウは降伏応力流体。縁の土手を √ の式で作り、ルウ面を max の1本の式で出す |
| [牛丼.js](samples/牛丼.js) | 肉の濃さは肉の色ではなく、琥珀色のつゆの膜が作る |

### 汁・煮物

| ファイル | そこでしか出てこない技術 |
| --- | --- |
| [お味噌汁.js](samples/お味噌汁.js) | 濁った液体。汁は作らず、沈んだ具の深さを 1-exp(-σd) で汁面に焼き込む |
| [おでん.js](samples/おでん.js) | 液面の下の最上点を焼き込む。具は高さ場でいちばん低い所へ詰める |
| [肉じゃが.js](samples/肉じゃが.js) | 煮汁は透明なニス。膜の厚みを高さ・向き・隙間で決める。凸包・布・鎖で盛る |

### 麺

| ファイル | そこでしか出てこない技術 |
| --- | --- |
| [うどん.js](samples/うどん.js) | 曲率を持続させたウォーカーと位置ベースの緩和で麺を絡ませる。つゆは RGB 別の吸収 |
| [そば.js](samples/そば.js) | うどん.js の派生。角の立った細い断面、灰色を含んだ地色、黒い星 |
| [ラーメン.js](samples/ラーメン.js) | そば.js の派生。かん水の黄色、ちぢれ、香味油の油滴、チャーシューの渦 |
| [スパゲッティ（ナポリタン）.js](samples/スパゲッティ（ナポリタン）.js) | 1人前の麺を1本ずつ全部持ち、トングで盛るところから物理で解く。ケチャップは麺の溝に残る |
| [スパゲッティ（トマトソース）.js](samples/スパゲッティ（トマトソース）.js) | 麺はナポリタンと共通。麺の上に厚く掛かったソースと、煮えた角切りトマト |
| [スパゲッティ（カルボナーラ）.js](samples/スパゲッティ（カルボナーラ）.js) | 麺はナポリタンと共通。卵のソースが麺の溝を埋め、余りが皿の底に溜まる |
| [焼きそば.js](samples/焼きそば.js) | トマトソースの派生。縮れと実寸の麺の量。具を突き抜けないよう上下を決め直す |

どのファイルも先頭に「構成」というコメントがあり、`0. CONFIG` → `1. Rng` → `2. Noise` →
`3. Mesh utils` → `4. Fields / Section / Shape` → `5. TextureLab` → `6. 本体` →
`7. 皿・板・トレイ` → `8. Scene / 物理` → `9. GUI` の順に並んでいます。

コメント中の **【対策】** は「一度失敗して直した記録」です。なぜその数値なのか、
なぜその順番なのかは、たいていそこに書いてあります。

---

## 章立て

### 第I部 — 1皿をつくる（00〜11）

1本の .js ファイルを、上から順にほどいていく構成です。

| | 章 | 内容 |
| --- | --- | --- |
| 00 | まず動かしてみる | インストールなし。ブラウザだけで33本を動かす手順 |
| 01 | 手続き生成 | モデルも写真も読み込まず、実行した瞬間に座標と模様を計算で作る |
| 02 | 乱数 | `Math.random()` を使わない理由。種を渡すと毎回同じ結果になる乱数を書く |
| 03 | ノイズ | となり合う値がなめらかにつながる乱数。重ねると焼きムラや生地の肌理になる |
| 04 | かたち | 断面を1枚描いて軸のまわりに回す。回らないものは外形×縦断面で作る |
| 05 | 面と法線 | 3Dモデルの正体は座標の配列と三角形の番号表。裏返ると立体が消える理由 |
| 06 | テクスチャ | UVで立体と画像を対応させ、模様を1ピクセルずつ計算で描く（色・粗さ・凹凸の3枚） |
| 07 | PBR | 「照っている」「ぬれている」を数値で書く。粗さ・クリアコート・透け |
| 08 | 物理 | 皿への盛り付けは手で置かない。重力と摩擦を与えて Havok に任せる |
| 09 | 部品 | 青のりもかつお節も、テクスチャに描くと消える。実体のかけらとして撒く |
| 10 | 曲がり | 先に軸を決め、断面を軸に垂直に置いていく（掃引） |
| 11 | 光 | 同じ料理でも光で別物になる。IBL・影・露出・トーンマッピング |

### 第II部 — 火が通ったものをつくる（12〜15）

野菜編では出てこなかった、料理だけの 4 つの難所。

| | 章 | 内容 |
| --- | --- | --- |
| 12 | 焼き色 | 焼き色は最後に塗る飾りではない。形と結びついていないと「汚れ」に見える |
| 13 | 透け | 透けを切ると、白玉は石膏に、赤身は消しゴムになる。厚みを持たせる |
| 14 | 粒 | 茶碗一杯は約1400粒。説得力を決めるのは粒間の暗がりで、SSAOでは出ない |
| 15 | 差分 | トーストとエッグトーストは同じプログラム。色を変えただけでは別物にならない |

### 第III部 — 定食屋の一皿をつくる（16〜19）

サンプルが増えて出てきた、4 つの難所。

| | 章 | 内容 |
| --- | --- | --- |
| 16 | 衣 | パン粉は寝ながら重なった薄い板、天ぷらは泡の花。揚げ色の向きは衣によって逆になる |
| 17 | 麺 | 手で並べると籠になる。曲率が持続するウォーカーで描き、位置ベースの緩和で押し合わせる |
| 18 | 汁 | 液体は作らず、沈んだ物の深さを液面に焼く。出汁も煮汁もルウも `exp(-σ×2d)`。カレーは水ではない |
| 19 | 盛る | 物理に任せるか、高さ場で解くか、式で解くか。盛り付けの解き方は料理が決める |

各章には **その場で動かせる実験** が 1 つずつ入っています（全 19 個）。
外部ライブラリは使わず、Canvas 2D の上にミニチュアのレンダラを組んであります。

---

## サムネイルの収録

```sh
node tools/shoot.js            # 33本ぜんぶ
node tools/shoot.js トースト   # 名前で絞り込み（部分一致）
```

ヘッドレスの Chrome を DevTools プロトコルで動かし、**サンプルを実際に実行して撮ります**。
生成物は `assets/thumbs/` に入り、リポジトリに入れて配ります。

1. ローカルに HTTP サーバを立てる（`file://` だと WebGL も CDN も面倒）
2. Chrome を `--headless=new --use-angle=swiftshader` で起動（GPU が無くても描ける）
3. `createScene()` の完了を待ち、**メッシュが増えず・動かなくなる**まで待つ
   （固定時間で待つと、唐揚げが宙に浮いた絵で撮れる）
4. 待つあいだは 1/6 解像度・影と後処理オフで回し、撮る直前に等倍へ戻す
5. GUI（右下のスライダー）だけ隠し、描かれた画素から被写体の枠を求めて切り出す

環境変数: `SHOOT_DEBUG=1`（各段階の所要時間と切り出し枠）、`SHOOT_DUMP=1`（メッシュ一覧）、
`SHOOT_BUILD_TIMEOUT`（組み立て待ちの上限 ms、既定 600000）。

再収録が要るのは**サンプルの見た目を変えたときだけ**です。

## 動作確認

```sh
node tools/verify-play.js      # play.html で 33 本が本当に動くか
```

SSAO2 を使うサンプル（牛丼・生姜焼き・フランスパン）は SwiftShader だと1枚に数秒かかり、
既定の3秒では描画ループが進まないことがあります。そのときは見張る時間を延ばしてください。

```sh
VERIFY_FRAME_WAIT=30000 node tools/verify-play.js 牛丼
```

`play.html` を実際に開いて、`createScene()` が値を返し、描画ループが回り、
ページ内にエラーが出ていないことを確かめます。

---

## 姉妹リポジトリ

同じ Babylon.js による手続き的モデリングを、題材を変えて解説しています。

| サイト | リポジトリ | 内容 |
| --- | --- | --- |
| [やさいのつくりかた](https://cx20.github.io/VirtualVegetablePlant/) | [VirtualVegetablePlant](https://github.com/cx20/VirtualVegetablePlant) | 野菜・果物・きのこの形や表面の模様を、計算とコードで作る方法を解説します。 |
| [たべもののつくりかた](https://cx20.github.io/VirtualFoodCourt/) | [VirtualFoodCourt](https://github.com/cx20/VirtualFoodCourt)（このリポジトリ） | 料理を題材に、形に加えて焼き色や透け、衣・麺・汁、盛り付けなどの表現を解説します。 |
| [おかしのつくりかた](https://cx20.github.io/VirtualSweetsFactory/) | [VirtualSweetsFactory](https://github.com/cx20/VirtualSweetsFactory) | お菓子を題材に、型で抜く、焼く、たれを掛けるといった工程や、やわらかい物が触れ合って変形する表現を解説します。 |

---

## ライセンス

[MIT License](LICENSE) です。サンプルのコード、解説ページ、サムネイル画像を含む、このリポジトリの内容すべてに適用されます。

実行時に CDN から読み込む Babylon.js（Apache License 2.0）と Havok Physics（MIT License）は、
このリポジトリには含まれていません。それぞれのライセンスに従います。
