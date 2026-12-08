# 読書の山
<img width="889" height="553" alt="AppImage" src="https://github.com/user-attachments/assets/00c25a92-a9d9-4b20-9ba0-00afebbce7c4" />

> [!WARNING]
> **WIP（Work in Progress）**: このリポジトリは現在開発途中です。実装内容や仕様は変更される可能性があります。

読了した本を、ページ数に応じた厚みの3Dモデルとして机の上に平積みするWebアプリです。読んだ量が山の高さになって残るので、冊数の一覧だけでは分かりにくい達成感を画面で見られます。

外部APIやデータベースは使っていません。入力した本はブラウザの `localStorage` にだけ保存します。

## 主な機能

- タイトルとページ数を入力すると、その厚みの本が山の一番上に積まれる
- 厚みは `ページ数 × 0.0022` で、見た目が潰れたり画面を埋めたりしないよう 0.08 から 2.4 の範囲に収める
- 表紙の幅と奥行きは共通。色はタイトルから自動で決まる
- 一つの山が高くなりすぎると、右に次の列を始める
- 初回表示用のダミー数冊、冊数と合計ページ数、1冊の削除、山のリセット
- マウスで視点を回し、スクロールでズームできる
- 追加した本は再読み込み後も残る

## 技術スタック

- TypeScript
- React 19
- Vite
- Three.js（React Three Fiber / drei）
- 保存先はブラウザの `localStorage` のみ

3Dは React Three Fiber を使っています。本の配列をそのままメッシュにでき、入力フォームと同じReactの状態で追加と削除が済みます。

## ディレクトリ構成

```
src/
  App.tsx                 # 入力、集計、保存のつなぎ込み
  components/             # フォーム、集計、3Dシーン、本のメッシュ
  lib/                    # 厚み、積み位置、表紙色、localStorage
  data/seedBooks.ts       # 初回表示用のダミー
  types.ts                # 本の型
public/                   # ファビコンなどの静的ファイル
```

## 環境構築・起動

Node.js が必要です。

```bash
npm install
npm run dev
```

開発サーバーは http://localhost:5173/ で開きます。

```bash
npm run lint      # 静的解析
npm test          # 保存と積み位置の確認
npm run build     # 型チェックと本番ビルド
npm run preview   # ビルド結果の確認
```

## 環境変数とセキュリティ

このアプリは環境変数を使っていません。APIキーもサーバーもありません。そのため `.env.example` は置いていません。

書籍データはそれぞれのブラウザ内に残り、リポジトリには含まれません。`.env` と `.env.*` は Git の対象外です。あとからAPIキーなどを足すときは、名前と用途だけを `.env.example` に書き、値そのものはコミットしないでください。

画面にも「このブラウザの中だけに残り、サーバーへは送らない」と出します。Cookie や外部への送信はないので、同意バナーは置いていません。

## データの退避

「書き出す」は、今の山を `book-stack-3d.json` としてダウンロードします。中身は保存と同じ JSON 配列です。「読み込む」はその配列で山を置き換えます。タイトル、ページ数、色、日時の形に合わない要素は除きます。

保存に失敗したときは画面に出ます。JSON として読めない値が入っているときは、種本で上書きせず、元の文字列を書き出すか捨てるかを選べます。

## 公開

このリポジトリには配信先がありません。公開するときは `npm run build` の `dist/` を、HTTPS の静的ホストへ置きます。アプリにサーバーは足しません。

`index.html` は短いキャッシュ、`assets/` のハッシュ付きファイルは長いキャッシュにします。次のヘッダーはホスト側で付け、3D 表示が壊れないことを確認してから有効にします。

- `Content-Security-Policy`: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: no-referrer`
- `Permissions-Policy`: カメラ、マイク、位置情報を無効
- HSTS は HTTPS のホストだけで有効にする

`og:image` は `/og.png` です。公開 URL が決まったら、クローラ向けに絶対 URL へ変えます。

戻すときは、一つ前のコミットで作り直した `dist/` を同じ場所へ置き直します。

WIP の表示は、保存失敗と壊れたデータの扱い、書き出し、一覧の名前とコントラスト、独自のファビコン、上の配信手順を確認したあとで外します。
