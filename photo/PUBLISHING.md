# 生成画像の転送・公開手順

## 適用範囲と実証

ChatGPTで生成された採用済み画像を、ユーザーの端末操作なしでGitHub Pages上の写真探索に掲載する手順。
2026-12-08 JST の [PR #30](https://github.com/nomuonji/my-world/pull/30) で3枚のWebPをこの経路で転送し、ローカルのGit blob SHAとGitHub返却SHAの一致、単体・ブラウザテスト、本番公開検証を確認した。
コンテナとGitHubコネクタの間に直接ファイル共有がないことは、転送不能の根拠にならない。以下は実証済みの代替経路である。コネクタやツールが実際に利用不能な環境では、その制約を明示する。

## 1. 画像を確認して転送用添付を作る

画像の採用・公開権限を確認する。元画像が作業環境に存在することを確認し、PillowでWebPに変換する。次の例は実証済みの1280px長辺、品質84の設定。画質が必要な場合は寸法・品質を維持または引き上げてよい。画像の内容自体は変更しない。
画像生成元の正確なファイル名は実際のツール出力から取得する。

```python
from pathlib import Path
from PIL import Image
from IPython.display import FileLink, display
import base64, hashlib, io

source = Path("/mnt/data/<実際の生成画像ファイル名>")
name = "<一意な観測ID>"
im = Image.open(source).convert("RGB")
im.thumbnail((1280, 1280))
buf = io.BytesIO()
im.save(buf, format="WEBP", quality=84, method=6)
data = buf.getvalue()
sha = hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()
p = Path("/mnt/data") / f"{name}-transfer.html"
p.write_text('<!doctype html><meta charset="utf-8"><img src="data:image/webp;base64,'
             + base64.b64encode(data).decode() + '">', encoding="utf-8")
print(name, im.size, len(data), sha)
display(FileLink(str(p)))
```

HTMLは一時的な転送用添付であり、サイトへの掲載物ではない。生成した添付のIDをツール結果または会話ファイル一覧で確認する。Python内のFileLink表示だけでは添付が登録されない場合がある。その場合は実在する転送HTMLをユーザー向けのプレビューリンク（sandbox:/mnt/data/実ファイル名）として提示し、アップロード通知または会話ファイル一覧で登録を確認してから同じ処理を続ける。
添付の実データは会話ファイル読み取りを使って取得する。ネイティブ画像の読み取り結果が不透明な画像ポインタの場合も、このテキスト添付経路を試す。

## 2. 添付からGitHub blobへ直接転送する

ChatGPTのCode Modeで、会話ファイルの読み取りとGitHubコネクタのblob作成を同一呼び出し内で実行する。巨大なbase64をモデルの回答やツール出力に展開しない。
ツールの現行スキーマを確認してから、以下の実証済み例を適用する。

```javascript
const repo = "nomuonji/my-world";
const id = "<実際の転送用HTML添付ID>";
const expected = "<Pythonが出力したGit blob SHA>";
const r = await tools.files__read({
  read: [{ref_id:id, mode:"full", max_lines:20}]
});
const raw = r.results[0].content.filter(x=>typeof x==="string").join("");
const b64 = raw.match(/data:image\/webp;base64,([A-Za-z0-9+/=\s]+)"/)?.[1]?.replace(/\s/g,"");
if (!b64) throw Error("WebP payload not found");
const b = await tools.mcp__GitHub__create_blob({
  repository_full_name:repo, encoding:"base64", content:b64
});
if (b.result.sha !== expected) throw Error("Git blob integrity mismatch");
text({sha:b.result.sha, verified:true});
```

添付が取得できない場合は、実際の添付ID、会話ファイル一覧、HTML生成の出力、読み取り範囲を確認する。読み取りが分割される場合は全範囲を取得して結合する。ハッシュ不一致はデータ欠損・変換ミス等として扱い、そのblobを掲載しない。
転送不能を宣言する前に上記経路を試し、失敗した具体的な段階とエラーを記録する。既にアップロードされた同一blobは再転送不要。

## 3. 写真とカタログを同じ変更で登録する

GitHubの最新mainを確認して作業ブランチを作成。create_treeで検証済みblob SHAを次の形式で参照する。
```json
{"path":"photo/images/<観測ID>.webp","mode":"100644","type":"blob","sha":"<検証済みSHA>"}
```
同じ変更で photo/scenes.json に観測を登録する。title、region、place、time、actor、description、file、query、source、status、linksを現行スキーマに従って設定する。queryとsourceは実際の出典がある場合のみ指定し、不明ならnull。地理未確定の場面は unlocated:true とし、実在しない経路や座標を追加しない。構想景観と原稿に基づく観測は区別する。既存写真を上書きしない。
create_commit、update_ref（expected_shaによる競合検出）、PR作成を行う。権限あるローカルgit環境で同じ検証を行いコミットする経路も可。

## 4. 公開の終了条件

- 登録した全写真の実ファイルが存在し、blob SHAが変換元WebPと一致している。
- カタログと既存街路グラフの整合、追加写真の実画像読み込みをテストする。既存のPhoto world explorer CIを利用し、追加画像を直接開けることをブラウザで検証する。
- テスト成功後、権限と依頼範囲に従いPRをmainへマージする。
- GitHub Pagesの公開検証と、可能なら個別の `https://nomuonji.github.io/my-world/photo/?scene=<観測ID>` および画像URLで実画像を確認する。CIの成功だけでは個別URLの確認済みとは言わない。
- 結果を採用枚数・commit・PR・検証結果とともに報告する。本番未確認は未確認と記録する。

公開を依頼されていない、非採用、権限不足、ツール障害、利用制限等の場合は理由を明記する。生成画像が会話に表示されたことや、端末内の画像インポートは公開の完了ではない。無関係な地図改修を作業の前提にしない。

## 評価から次の制作へ
My World の生成写真について、本人が「いい」「採用」などの肯定評価を明示した場合、その該当作品のサイト公開承認として扱う。追加の公開確認は不要。肯定された画像だけを登録し、近似案・未評価案・ボツまで同時採用しない。採用評価を記録し、実画像の転送・ハッシュ確認・カタログ登録・検証・マージ・公開確認を行ったうえで、別の新規場面を制作する。否定された作品は公開しない。公開済み作品への明示的な削除指示は反映する。地図改修や位置確定を前提にしない。公開が阻まれた場合は実際の阻害要因と未完了段階を明記し、公開成功と混同しない。
