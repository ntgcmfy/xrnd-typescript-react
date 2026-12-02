# 工程4のレポート

## やったこと

- ブランチ `task/2-ai-draft` で、タスク2（評価シートの AI 下書き）を作りました。
  - `Evaluation` テーブルとマイグレーション、評価シート画面（読み取り専用のメモ欄、4つの評価基準、強み、懸念点、推薦、要約）を追加しました。
  - 下書き API `POST /api/interviews/[id]/evaluation/draft` と `GET /api/interviews/[id]/evaluation` を追加しました。AI の呼び出しは `src/lib/ai/draft-evaluation.ts` にあります（Responses API、zod の Structured Outputs、`store: false`、60秒のタイムアウト、リトライなし）。プロンプトは `src/lib/ai/prompts/`、`AI_MOCK=true` 用の固定モックは `src/lib/ai/mocks/` に置きました。
  - 出力チェック `verify-draft.ts` を追加しました（4つの基準を決まった順番で、点数は 1〜5 または null、文字数の上限、推薦の値）。メモにない根拠の引用は取り除き、ルール違反は 502 になります。
  - メモ欄での「根拠を表示」のハイライト、チェック結果（人柄の判断を最初に指摘）、「現在の内容を置き換えますか？」の はい / いいえ の確認を追加しました。
- 実際に試してから AI の結果を改善しました。モデルが点数をつける前にチェックを書くようにし、プロンプトに人柄と文字数のルールを足し、引用の一致は大文字小文字と文末の句読点を無視するようにしました。「Not in the notes」というチェックの種類は削除し、`docs/requirements.md`、`docs/design.md`、`docs/tasks.md` とルールを合わせて直しました。
- シートを作り直しました。点数バッジ、1枚の評価カード、自動で伸びるコメント欄、大きい画面で固定されるメモ欄、チェック結果の「メモで見る」ボタンです。
- テスト: 偽の AI 出力を使った `verify-draft` と `highlight` のユニットテスト、下書き API の結合テスト（OpenAI はモック）、モックで「AI draft」を押すところまで広げた E2E を書きました。

## AI に任せたことと、自分で確かめたこと

| AI に任せたこと | 自分で確かめたこと・直したこと |
| --------------- | ------------------------------ |
| `implementer` がタスク2（テーブル、下書き API、プロンプト、モック、検証関数、シート画面、テスト）を作りました。 | `npm run check` と `npm run e2e` を実行し、`docs/requirements.md` の入力例などで AI 下書きを手で試しました。 |
| `reviewer` がタスク2を「Done when」とルールに照らして確認しました。 | 結果を読み、どのテストも本物の OpenAI API を呼んでいないことを確かめました。 |
| 最初のプロンプトと引用の一致判定。 | 最初の下書きは指摘が少なく、大文字小文字や句読点の違いで引用がよく消えました。プロンプトの順番（チェックを先に）を変え、人柄のルールを足し、一致判定をゆるめて、新しい判定のテストを足しました。 |
| 最初のシートのレイアウト。 | 編集しながらメモを読みにくかったので、固定のメモ欄、点数バッジ、「メモで見る」で作り直しました。 |
| 変更後のドキュメント更新。 | 要件・設計・タスク・ルールで、チェックの種類について書いてあることが同じになっているか確かめました。 |

## 詰まったことと、解決のしかた

- AI が書いた根拠の引用がメモと完全には一致せず、ハイライトが出ないことがありました。大文字小文字と文末の句読点を無視して一致させ、一致しない引用はチェックとして表示せず静かに取り除くようにしました。
- 人柄の判断が安定して指摘されませんでした。モデルにチェックを先に書かせ、プロンプトに明確なルールを足しました。
- 長いシートが広い画面で使いにくかったので、固定のメモ欄と自動で伸びるテキスト欄にしました。

## かかった時間

| 手順 | 時間 |
| ---- | ---- |
| API キーとモデルを設定し、AI 機能の規約を読む | 45分 |
| タスク2を AI に作らせ、工程2の例と比べて直す | 3時間 |
| 失敗したときの動きを確かめ、E2E テストに AI の結果を足してマージする | 1時間30分 |
| レポートを書く | 30分 |
| 合計 | 5時間45分 |

---

# Step 4 Report (English)

## What I did

- Built Task 2 (AI draft on the evaluation sheet) on the branch `task/2-ai-draft`.
  - Added the `Evaluation` table with a migration, and the evaluation sheet screen: read-only notes box, 4 criterion blocks, strengths, concerns, recommendation and summary.
  - Added the draft API `POST /api/interviews/[id]/evaluation/draft` and `GET /api/interviews/[id]/evaluation`. The AI call lives in `src/lib/ai/draft-evaluation.ts` (Responses API, Structured Outputs with zod, `store: false`, 60 second timeout, no retry). The prompt is in `src/lib/ai/prompts/` and the fixed mock for `AI_MOCK=true` is in `src/lib/ai/mocks/`.
  - Added the output check `verify-draft.ts` (4 criteria in fixed order, score 1–5 or null, length limits, recommendation values). It drops evidence quotes that are not in the notes, and a broken rule becomes a 502.
  - Added "Show evidence" highlighting in the notes box, check results (personality judgments are flagged first), and the "Replace the current content?" Yes / No confirmation.
- Improved the AI result after trying it: the model now fills the checks before scoring, the prompt has stricter personality and length rules, and quote matching ignores case and trailing punctuation. I removed the "Not in the notes" check kind and updated `docs/requirements.md`, `docs/design.md`, `docs/tasks.md` and the rules to match.
- Redesigned the sheet: score badges, one Evaluation card, auto-growing comment boxes, a sticky notes box on large screens, and a "Show in notes" button on check results.
- Tests: unit tests for `verify-draft` and `highlight` with fake AI output, an integration test for the draft API (OpenAI mocked), and the E2E flow extended to press "AI draft" with the mock.

## What I left to the AI, and what I checked myself

| Left to the AI | What I checked or fixed myself |
| -------------- | ------------------------------ |
| The `implementer` built Task 2 (table, draft API, prompt, mock, verification function, sheet screen, tests). | I ran `npm run check` and `npm run e2e`, and tried the AI draft by hand with the input example from `docs/requirements.md` and other example from . |
| The `reviewer` checked Task 2 against its "Done when" and the conventions. | I read the verdict and confirmed that no test calls the real OpenAI API. |
| The first prompt and quote matching. | The first draft flagged too little and quotes were often dropped because of case and punctuation. I changed the prompt order (checks before scoring), added the personality rules and relaxed the matching, then added tests for the new matching. |
| The first sheet layout. | It was hard to read the notes while editing. I redesigned it with a sticky notes box, score badges and "Show in notes". |
| Updating the docs after the changes. | I made sure the requirements, design, tasks and rules all say the same thing about the check kinds. |

## Problems and how I solved them

- Evidence quotes written by the AI did not always match the notes exactly, so highlights were missing. I made the match ignore upper/lower case and end punctuation, and unmatched quotes are removed silently instead of shown as a check.
- Personality judgments were not flagged reliably. I made the model fill the checks first and added clear rules to the prompt.
- The long-form sheet was awkward on wide screens. I used a sticky notes box and auto-growing text areas.

## Time spent

| Step | Time |
| ---- | ---- |
| Set up the API key and the model, and read the rules for the AI feature | 45 min |
| Have the AI build Task 2, compare with the step 2 example and fix | 3 hours |
| Check the behavior on failure, add the AI result to the E2E test and merge | 1 hour 30 min |
| Write the report | 30 min |
| Total | 5 hours 45 min |
