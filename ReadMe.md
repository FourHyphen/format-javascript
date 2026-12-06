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

## リンタ
### インストール
Node.js 22.22.1 以上で `npm install` を実行し、VS Code の推奨拡張 `Oxc` を有効にする。

### 挙動
1. VS Code 上で使う。
2. 入力中には診断しない。
3. ファイルを保存したときに警告・エラーをエディタに表示し、自動修正はしない。
4. `git commit` 時はステージしたファイルだけを検証する。そこにエラーがあればコミットを中止し、警告だけなら表示して通す。

既存の js プロジェクトを流用すると上記 4 で自身の変更外コードでエラーとなる可能性がある。リンタの静的解析でエラーとなる問題は本番リリースに含めてはいけない内容のためこの挙動とする。

### 挙動を実現する設定
- `./package.json`
  - `oxlint` と `husky` と `lint-staged` をインストールする
    - `husky` は `./.git/hooks/pre-commit` を直接作成すれば不要だが、Git 管理に pre-commit 設定を含めるために使用する
  - ```jsonc
    "devDependencies": {
      "husky": "^9.1.7",
      "lint-staged": "^17.6.3",
      "oxlint": "^1.96.0"
    },
    ```
- `./.vscode/settings.json`
  - `oxc.lint.run` は `onSave`
  - `source.fixAll.oxc` は `never`
  - Oxfmt による保存時の整形を有効にするよう注意
- `./.husky/pre-commit`
  - `lint-staged --verbose` を実行する
  - `./package.json` 記載の拡張子に一致したファイルについて、変更行だけではなくステージした内容全体を Oxlint で検証する

### 実行コマンド
- 全ファイルに適用する: `npm run lint`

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
