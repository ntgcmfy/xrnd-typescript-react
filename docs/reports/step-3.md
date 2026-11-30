# 工程3のレポート

## やったこと

- `.opencode/rules/project-conventions.mdc` に規約を足しました。
  - 検証: エンティティごとに zod スキーマを 1 つ。文字は trim してから確認し、route handler でも再確認する。エラーは 400 で `{ errors: { field: message } }` を返す。
  - AI 出力の検証: 純粋な検証関数、専用のエラークラス（502）、`store: false`、60 秒タイムアウト、リトライなし、メモは「データ」としてだけ扱う。
  - プライバシーとログ: メモ・応募者名・プロンプト・AI 出力はログに出さない。URL に個人情報を入れない。「実在の個人情報は入力しないでください」の注意書き。AI の結果に個人属性を使わない。推薦は必ず「下書き」と表示する。
  - 見た目: `frontend-design` スキル、`src/components/ui/` の共通部品、ボタンの色の役割、44px 以上の領域、360px 〜 `max-w-3xl`（大きい画面は `lg:` で最大 `max-w-6xl`）、タスク 7 までは画面の文言を英語にする。
- ブランチ `task/1-register-and-list` でタスク 1（応募者と面接の登録と一覧）を作りました。
  - `Applicant`・`Interview`・`Evaluation` モデルとマイグレーション。すべての行はユーザーに属し、他のユーザーのデータは 404 を返す。
  - 画面: 応募者一覧、応募者の新規登録、面接一覧つきの応募者詳細、面接の新規登録、評価シートの仮ページ。
  - API: `/api/applicants`、`/api/applicants/[id]`、`/api/applicants/[id]/interviews`、`/api/interviews/[id]`。
  - テスト: 検証の単体テスト、Neon のテスト用ブランチを使う結合テスト、E2E 1 本（サインアップ → 応募者と面接を登録 → 一覧で確認 → ログアウト）。
- タスク 1 を採用担当者が使いやすい見た目に直し、残りの文言を英語にし、広い画面でもレイアウトが崩れないようにしました。

## AI に任せたことと、自分で確かめたこと

| AI に任せたこと | 自分で確かめたこと・直したこと |
| --------------- | ------------------------------ |
| `implementer` がタスク 1（スキーマ、API、画面、zod スキーマ、テスト）を作った。 | レビュー役の FAIL の回数: 0 回。`npm run check` と `npm run e2e` を実行し、どちらも通った。 |
| `reviewer` がタスク 1 を「Done when」と規約に照らして確認した。 | 広い画面にすると UI が小さすぎた。ページの一部に日本語も残っていた。そこで、画面の大きさに合わせて見た目が良くなるようレスポンシブに直した。 |
| `frontend-design` スキルで見た目を直し、文言を英語にした。 | 最初の版は地味だったので、Claude 用のデザインスキルを追加し、`docs/design.md` に「Look and feel」の節を足した。言語もすべて英語にした。 |

## 詰まったことと、解決のしかた

- 追加したスキルのファイルが整形されておらず、`npm run check` が失敗した。整形して、チェックが通った。
- 言語を変えたあと、単体テストと E2E がまだ日本語の文言を探していた。英語の文言に直した。
- 広い画面用のレイアウト（`max-w-6xl`）が、規約の「最大 `max-w-3xl`」と食い違っていた。広い画面に合わせたのは意図的なので、規約を「スマホとタブレットは `max-w-3xl`、大きい画面は最大 `max-w-6xl`」に直した。

## かかった時間

| 手順 | 時間 |
| ---- | ---- |
| Neon データベースに接続する | 15分 |
| 環境を入れて、チェックのテストを動かす | 45時間 |
| ハーネスのテンプレートを読んで調べる | 1時間 |
| `project-conventions.mdc` に規約を足す | 30分 |
| implementer と reviewer でタスク 1 を作る | 30分 |
| 動かして確認し、見た目・英語化・レイアウトを直す | 1時間 |
| レポートを書く | 45分 |
| 合計 | 4時間 45分|

---

# Step 3 Report (English)

## What I did

- Added rules to `.opencode/rules/project-conventions.mdc`:
  - Validation: one zod schema per entity, text is trimmed, the route handler checks again, and errors are 400 with `{ errors: { field: message } }`.
  - AI output verification: a pure checking function, own error class (502), `store: false`, 60 second timeout, no retries, and notes treated only as data.
  - Privacy and logging: never log notes, names, prompts or AI output; no personal data in URLs; the "Do not enter real personal information." note; no personal attributes in the AI result; the recommendation is always labelled a draft.
  - Look and feel: the `frontend-design` skill, shared parts in `src/components/ui/`, colour roles for buttons, 44px targets, 360px to `max-w-3xl` (up to `max-w-6xl` on large screens with `lg:`), and English-only screen text until Task 7.
- Built Task 1 (register and list applicants and interviews) on the branch `task/1-register-and-list`:
  - `Applicant`, `Interview` and `Evaluation` models with a migration. Every row belongs to a user, and another user's data returns 404.
  - Screens: applicant list, new applicant, applicant detail with its interviews, new interview, and an evaluation page placeholder.
  - APIs: `/api/applicants`, `/api/applicants/[id]`, `/api/applicants/[id]/interviews` and `/api/interviews/[id]`.
  - Tests: unit tests for validation, integration tests on the Neon test branch, and one E2E flow (sign up, add an applicant and an interview, see them in the lists, log out).
- Restyled Task 1 to be friendly for recruiters, translated the remaining text to English, and made the layout responsive on wide screens.

## What I left to the AI, and what I checked myself

| Left to the AI | What I checked or fixed myself |
| -------------- | ------------------------------ |
| The `implementer` built Task 1 (schema, APIs, screens, zod schemas, tests). | Reviewer FAIL count: 0. I ran `npm run check` and `npm run e2e` and both passed. |
| The `reviewer` checked Task 1 against its "Done when" and the conventions. | The UI was too small on a wide screen, and some Japanese text was left on the pages. I made the layout responsive so it looks better at every screen size. |
| Restyling with the `frontend-design` skill and translating the text to English. | The first version looked plain, so I added a design skill for Claude and a "Look and feel" section to `docs/design.md`. I also changed all the text to English. |

## Problems and how I solved them

- `npm run check` failed because the added skill files were not formatted. I formatted them and the check passed.
- After the language change, the unit and E2E tests still looked for Japanese text. I updated them to the English text.
- The wide-screen layout (`max-w-6xl`) disagreed with the rule "at most `max-w-3xl`". I made the wide layout on purpose, so I changed the rule to "`max-w-3xl` on phones and tablets, at most `max-w-6xl` on large screens".

## Time spent

| Step | Time |
| ---- | ---- |
| Connect to Neon database | 15 min |
| Install environment and run checking test | 45 min |
| Read and research harness template | 1 hour |
| Add the rules to `project-conventions.mdc` | 30 min |
| Build Task 1 with the implementer and reviewer | 30 min |
| Run the app, restyle, translate, fix the layout | 1 hour |
| Write the report | 45 min |
| Total | 4 hours 45 min |
