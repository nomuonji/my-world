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

## 動的観測（固定アトラスとは別経路）
任意の有効な組合せの場所・区画・観測者・年代・時間帯・天候・焦点・撮影縮尺を指定して、一枚用の完成プロンプトを動的生成する。固定20場面は基準観測として維持する。共通思想・地理・アンカーの見た目は引き続き world.md が正本であり、分解データはそのIDを参照して具体的な観測条件を追加する。原稿の二重コピーは作らない。

```sh
# 選択肢（場所・区画・主体・レンズ・時代など）
node manuscript/build/compile-query.mjs --catalog
# 例から実行。任意のJSONファイルまたはstdin（-）も可
node manuscript/build/compile-query.mjs manuscript/queries/examples/station-worker-evening.json
# 選択した根拠・可視/不可視システムの追跡つきJSON
node manuscript/build/compile-query.mjs manuscript/queries/examples/factory-worker-night.json --trace
node --test manuscript/build.test.mjs manuscript/tests/query-compile.test.mjs
```

stdoutのMarkdownを画像生成器へ渡す。出力先を指定するならシェルで任意の場所へリダイレクトする（静的アトラスの prompts/ は派生物検査対象なので混ぜない）。自由クエリは examples を複製して変更するか stdin にJSONを送る。未知の場所や制度は設定追加が必要で、勝手に確定しない。subject は局所的な出来事の創作指示、既存データを上書きする権限ではない。

- locations/：場所、内部区画、アクセス、活動時間、観測可能な制度と物体
- systems/：可視的な形、不可視の制約、対立、供給依存、原稿の因果ID
- actors/：主体の関心・観測可能範囲（架空類型であり個人の予測ではない）
- timelines/：年代、日内活動、季節・天候
- objects/：world.md C08の物体参照、使用可能年代、B01の修理前・中・後。K01/J01/F01は型の例、B01は特定個体。別画像間の同時所在を保証する時空間台帳は未実装。
- lenses/：縮尺・目の高さ・撮影の制約
- queries/examples/：7つの観測例（異なる主体・時刻・制度）
- build/compile-query.mjs：因果参照の選択・依存関係の展開・区画の検証・完成プロンプト出力

現段階は有限の構造化世界と、任意の有効なクエリに対する決定的な原稿コンパイラ。LLMによる自然文のクエリ化はチャット側で行えるが、自然文の矛盾を自動理解する機能、物理シミュレーション、時間をまたぐ主体の状態遷移、実画像の同一性保証、画像API呼び出しは未実装。未指定の細部は生成器の創作補完であり、自動的に世界の確定設定へ戻さない。

## 具体的な世界の細部（第1拡張）
[details/](details/) は思想・制度と目に見える物体の間を埋める観測原稿。70件の細部を、場所・区画・制度・縮尺・年代・時間・因果IDで管理。動的コンパイラが条件に合う最大3〜4件を異なる層から選ぶ。任意の `detailIds` で明示選択でき、範囲外の指定を拒否する。traceに採用・利用可能IDを返す。固定アトラスは基準としてそのまま維持。画像内の実現や品質は別途確認する。

修理だけに偏らない拡張として、出版・小劇場・理美容・公開協議・食堂を追加。言葉の発明、真剣な遊び、美の競合、同調しない自由、商売の虚飾、仕事の裏面が日常の形や行為に現れる。具体例はすべて創作仮説。世界データの無期限の改訂はGitで行い、画像の批評から足りない因果を補う。

第2拡張：寸法・接合・摩耗・光・衛生・用途・社会的理由をさらに30件追加し、25の全観測区画に細部を用意。新規原稿のkeywordsが主題に一致すれば優先し、それ以外は制度・層の多様性を維持する。自然文の意味理解ではなく、明示的な語の一致による選択。必要ならdetailIdsで指定する。

## 細部の説明責任
[AGENTS.md](AGENTS.md) を世界原稿の制作規律とする。全細部の観測可能な形・原因・具体的な別案との差を原稿に記録し、`--trace` で採用細部の説明責任を確認できる。新規や変更の際は説明できない装飾を追加しない。形式の合格は品質の証明ではない。

## 第3拡張：参加・言葉・身体・夜の生活
28件を増補し、4つの観測区画・4つの制度を追加。「貸し役」（任意の小役を引き受ける趣味会）、「返し名」（過去の語へ別年代の用例を返す閲覧室）、銭湯の着衣ロビー、工場の休憩室。これらは局所的な創作仮説であり、全住民に同じ慣習を課さない。費用・労働・閉鎖性・不同意・プライバシーを残す。各細部は現物の形と別案との差を個別に記録。観測例は queries/examples/borrowed-role-evening.json 等。固定アトラスは比較基準として維持し、実画像での表現は別途検証する。

## 第4拡張：都市の外部・供給と負担の契約
沿岸の水揚げ港、山間の製材所を都市圏外の地域として追加。運河北岸の卸売検品室と市役所の商取引相談につなぐ。24細部の説明責任を記録。『残り持ち』は品代から返品・処理費の負担を分離する一部卸の架空慣習。来歴が売れる文化の商業的な偽装と証拠の照合も描く。地域と工程は同じ画面へ混ぜず、依存システムを不可視の原因として使う。観測例は port-auction-morning、valley-mill-order、wholesale-burden-contract、provenance-consultation。数値・規格は架空設定で実際の衛生・工業基準を代替しない。

## 第5拡張：資産・親密さ・雇用・美の市場
24細部、4制度・4区画を追加。住宅管理窓口の『引受け幅』は所有価格と共同設備の費用見積りの区別。同居世帯の『手空き』は家事の時間を調整する俗称。有償短時間業務『試し手』は参加の入口であり、採用・安定収入を保証しない。展示販売の『賞借り』は評判が売買される市場で、評価・価格・作者の権利を区別する。いずれも一部地域・事業者の仮説で、文明全体の強制制度ではない。住戸の共同空間は居住者限定。既存の原理と具体的な対立を各細部の理由・別案に反映し、観測例 estate-buyer / household-evening / trial-work-counter / taste-and-price で利用できる。

## 第6拡張：2045年の未完成な文明
4区画（修理店、食品市場、学校、工場）に2045年専用の観測状態を追加。12細部に年代の上限を設定し、2070年の観測へ混入しないようにする。互換性の低い部品、修理価格の競争、回収の手間、既存授業と試行、専用品収益と試作費を記述。後の制度を最初から存在させず、試行錯誤と費用を残す。観測例 repair-2045 / market-2045 / school-2045 / factory-2045。時系列全体を自動シミュレーションするものではなく、選択した歴史的断面の仮説。現状の年代は2045と2070。詳細の任意 toYear は選択可能な上限を示す。

## 視野全体コンパイル（既定）
従来の3〜4件上限を置換。中景は主題・周辺・人物・建築・素材・光・背景の7領域、計27件まで。上限であって目標件数ではない。主題はfocus、周辺は同じ区画の他制度も可（closeはfocusのみ）。遠隔依存は不可視因果。detailIdsは明示指定を固定するが自動補完を止めない。trace.detailsは全採用ID、requestedDetailsは明示ID、bySlotは領域別ID、missingSlotsは不足領域、localContextSystemsは周辺制度、slotCapsは領域予算。季節・天候・時刻・年代・縮尺を検証し、未記述を別区画のデータで埋めない。旧layerからcoverageを保守的に推定。具体的な原稿が不足する領域は限定的な創作補完として区別する。既存固定アトラスは変更しない。

## 文明発明の試行：返し紋と相乗役
世界原稿 N07/N08/C09/M07 を追加。意匠・商い・皮肉を同じ機構に融合する局所文化として、駅南の返し紋の食肉店を記述。旧市場の細部は比較基準として保持。二方向で読む庇、包装、商いに参加する造形者、競合店まで21細部。観測例 turn-mark-customer。形と行為が思想を表すか、実画像で検証する。私的な思想原文は含めない。

## 文明発明の展開：裏晴れ
返し紋・相乗役を食肉店とは異なる理美容サービスへ展開。可変カット、本人が回す鏡翼、衣装造形者との共同制作、扇形の空間、通常カットとの競合を21件の説明責任付き細部として記述。柿色・青緑の造形は局所的な選択で、食肉店の色や形を使い回さない。観測例 counter-style-customer。画像の再現品質は別途評価。

## 裏晴れの成立条件の改訂
同じ21細部を増量せず改稿。通常35分4200円、可変55分6800円の架空の価格例から、満席時の追加時間の機会費用を考慮。一席だけの兼用設備と予約時だけの造形者、二つの通常席に修正。髪質・重量・自力で戻せること、点検・清掃・視線遮蔽を具体化。価格・寸法・重量は設計仮説であり、採算、安全、需要の実証ではない。観測例は既存 counter-style-customer を更新。

## 住人と世界の統合
採用済み住人の画像・名称・地区・説明は `photo/scenes.json` が唯一の正本。住人の `resident` に観測区画、年代、時刻、縮尺、同一性、固有の画風、主体性、行動、周囲への影響を追加する。追加設定は創作上の仮説（provisional）であり、地図座標や生活時刻の確定・本人の追加評価を意味しない。
動的コンパイラは地点・年代・時刻・縮尺を照合し、適合住人を最大2体の登場候補とする。 `residentIds: ["canal-creature"]` で明示登場、空配列で登場なし（局所的な環境の影響は残る）。異なる地点や時刻の明示指定はエラー。参照画像は trace.residentReferences に出力するため、生成時は実画像を別途渡す。背景と固有の描画文化を同一画面で共存させるが、生成画像の同一性は別途検証が必要。旧固定アトラス・3D・既存写真を自動で書き換えない。
新規住人の保存時はカタログに同じ拡張を付与し、観測区画がなければ追加し、テストと実画像の確認を行う。未登録の新作は自動登場させない。状態遷移シミュレーションや複数観測の同時所在保証は未実装。
