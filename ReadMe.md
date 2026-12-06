# プロジェクト設定
## フォーマッタ: oxfmt
### インストール
VSCode 拡張機能の Oxc(説明が Oxlint and Oxfmt editor integration のもの)をインストール

`.vscode/extentions.json` に拡張機能インストールを推奨するよう設定した

### 適用タイミング
- ファイル保存時にリアルタイムで適用され保存される
  - `.vscode/settings.json`
    - ```json
      "editor.defaultFormatter": "oxc.oxc-vscode",
      "editor.formatOnSave": true,
      "editor.formatOnSaveMode": "file",
      ```
- 以下コマンドによる上書き保存実行時

### 実行コマンド
- チェックのみ
  - `npm run format:check` もしくは `oxfmt --check`
- 全ファイルに適用し上書き保存
  - `npm run format` もしくは `npx oxfmt .`
- 一部ファイルやフォルダのみ適用し上書き保存
  - `npx oxfmt src/index.ts src/components`

### 対象外
- 以下は対象外と `.oxfmtrc.json` に設定した
  - Visual Studio 系ファイル
  - VB
  - Markdown

## 改行コード
### 挙動
個人の Git 設定(autocrlf)に依存せず、リポジトリ内の設定ファイルだけで Git リポジトリにテキストとして記録される全ファイルの改行を LF に揃える。

手元の作業ファイルはチェックアウト時に Windows 系ファイルのみ CRLF に変わる。(commit 時は LF の状態で登録される。この際も手元の作業ファイルは CRLF のまま。)
Git の `autocrlf` が `true` の場合、改行コードの違いが差分として認識されない。

WSL でも同じ設定で動くので特別な対応は不要。

### 挙動を実現する設定
#### Git チェックアウト時
- **`.gitattributes`**
  - 基本的に lf 指定
  - Windows 系ファイルは crlf 指定
    - Windows スクリプト、Visual Studio のソリューション・プロジェクト、MSBuild 設定、Windows UI リソースが該当
  - バイナリは変換しない
  - UTF-16 の `.reg` や `.rc` をテキストとして強制変換しないよう個別に `text=auto` 指定
  - 備考
    - `eol=` は `core.autocrlf` より優先される
    - 例外にも `text=auto` を使う

#### エディタでの作成・保存時
- **`.editorconfig`**
  - `.gitattributes` と同じ改行コードルールとなるよう設定
- **`.vscode/settings.json`**
  - `"files.eol": "\n"`(VSCode が新規ファイルを CRLF で作るのを防ぐ)

#### フォーマッタ(自動整形)
- **`.oxfmtrc.json`**
  - `"endOfLine": "lf"`

### 新形式追加手順
- Git のチェックアウト用と EditorConfig の保存用の両方に追記する
  - 適用結果は `git check-attr text eol -- 対象ファイル` で確認できる

### 既存プロジェクトへの中途導入時
- 導入時に一括 commit が必要
  - `git add --renormalize .` を一度だけ実行して commit すること
