# 世界原稿｜画像で文明の全貌を観測する

3D版とは独立した架空世界の原稿の正本。ここは3Dジオメトリ、個人の思想原典、評価DBではない。現行の文明は「裏面のある文明」、架空の2070年前後の汐継市。初版は制作仮説であり画像品質未検証。

## 使い方

**prompts/ 以下の各 Markdown ファイルを、そのまま一枚の画像生成プロンプトとして使える。** 共通世界原稿と各場面を自動合成しており、別ファイルを読む必要はない。atlas.json の全20場面を一枚ずつ撮ると、地理・歴史・インフラ・産業・家庭・文化・制度・環境・時間・物体の縮尺を跨いで同じ世界を観測できる。必要な画像は atlas.json が定義する。READMEやworld.md等を別の画像として生成する必要はない。

## 正本と派生物

- world.md：唯一の共通文明設定 W→N→C→M。思想上の公理、新概念、制度・歴史、物質文化。現行世界の記述はここへ。
- scenes/：各場面の固有原稿 S/R。場面の題材・構図・物体・行為を指定。
- atlas.json：撮影目録、範囲、因果参照。登録場面が画像セットを定義する。
- render-header.md：全画像に共通の生成契約。
- prompts/：上記を展開した、単独利用可能な完成プロンプト。**直接編集しない。**
- build.mjs：Node.js標準ライブラリのみ。manuscript/ 内外から実行可能。

```sh
node manuscript/build.mjs
node manuscript/build.mjs --check
node --test manuscript/build.test.mjs
```

## 画像目録

- [01-territory 都市圏の全体](prompts/01-geography/01-territory.md) — territory / geography / transport
- [02-countryside 都市を支える農村](prompts/01-geography/02-countryside.md) — territory / nature / food
- [03-transition 文明の変化の途中](prompts/02-history/03-transition.md) — history / architecture / labor
- [04-station 汐継駅・受渡し階](prompts/03-infrastructure/04-station.md) — transport / commerce / people
- [05-water-and-power 水・電力・保守の裏面](prompts/03-infrastructure/05-water-and-power.md) — energy / water / nature
- [06-market 食料市場と調理](prompts/04-economy/06-market.md) — food / commerce / ethics
- [07-factory 交換部品の生産工場](prompts/04-economy/07-factory.md) — industry / labor / technology
- [08-repair 手継ぎ工房](prompts/04-economy/08-repair.md) — craft / labor / aesthetics
- [09-household 団地の一室](prompts/05-home/09-household.md) — housing / family / care
- [10-care ケアと病院](prompts/05-home/10-care.md) — health / care / institutions
- [11-school 教育と技術の伝承](prompts/06-culture/11-school.md) — education / language / generations
- [12-fashion 服飾と新旧の美意識](prompts/06-culture/12-fashion.md) — fashion / identity / aesthetics
- [13-play 遊びの発明と参加](prompts/06-culture/13-play.md) — leisure / art / satire
- [14-media 広告と言語の生態](prompts/06-culture/14-media.md) — media / language / commerce
- [15-government 行政と社会的な対立](prompts/07-institutions/15-government.md) — law / governance / conflict
- [16-ritual 記憶と死者への関係](prompts/07-institutions/16-ritual.md) — ritual / memory / religion
- [17-waste 回収と見えない負担](prompts/08-limits/17-waste.md) — waste / ecology / labor
- [18-night 閉店後の街と孤独](prompts/08-limits/18-night.md) — time / maintenance / everyday
- [19-object 一つの物の履歴](prompts/09-details/19-object.md) — object / micro / material
- [20-junction 建物の接合部](prompts/09-details/20-junction.md) — object / micro / architecture

## 改善の流れ

前作を実見→不足する思想的・物質的因果を特定→上位の世界法則、新概念、制度、物質規則または場面を改訂→下流の影響を追跡→プロンプト再生成・チェック→実際の画像を同条件で比較。改訂時に他場面との地理・時間・物体・制度の矛盾を点検。設定が読めることと作品が優れていることは別。画像は観測結果であり、世界設定の正本ではない。共通原稿の変更は全プロンプトに自動伝播する。新場面を増やす場合は既存の穴を埋めるか、反例を検証する目的を明記。Git履歴で旧版と差分を保持し、原稿の肥大化や枚数を成果にしない。

## 分離境界

既存の docs/WORLD_DESIGN.md、DETAIL_CATALOG.md、scenes/、viewer.js、Blender は3D版の正本と実装。ここから自動同期・上書きしない。公開レポには架空世界の創作記述のみ。画像生成サービスへの直接API接続、ベクトル原本、本人の私的資料、定期稼働は含まない。
