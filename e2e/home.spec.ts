import { expect, test } from "@playwright/test";
import { mockDraftOutput } from "../src/lib/ai/mocks/draft-evaluation";

// The one flow shown in the presentation: sign up, add an applicant and an interview, AI draft, save, comparison, lists, log out
test("signs up, adds an applicant and interviews, creates an AI draft, saves sheets, compares them, and logs out", async ({
  page,
}) => {
  const stamp = Date.now();
  const applicantName = `E2E-TEST Applicant ${stamp}`;
  const interviewer = "E2E-TEST Interviewer";
  const notes = "E2E-TEST notes: test data only.";

  // The app starts in Japanese; this flow checks the English texts, so choose English first
  await page.context().addCookies([{ name: "lang", value: "en", url: "http://localhost:3100" }]);

  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);

  // The toggle switches the screen and the choice stays after a reload
  await page.getByRole("button", { name: "日本語" }).click();
  await expect(page.getByRole("heading", { name: "ログイン" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "ログイン" })).toBeVisible();
  await page.getByRole("button", { name: "EN" }).click();
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();

  await page.getByRole("link", { name: "Create an account" }).click();
  await page.getByLabel("Name").fill("E2E Test");
  await page.getByLabel("Email").fill(`e2e-${stamp}@example.com`);
  await page.getByLabel("Password (at least 8 characters)").fill("password-1234");
  await page.getByRole("button", { name: "Sign up" }).click();

  await expect(page.getByRole("heading", { name: "Applicants" })).toBeVisible();
  await expect(page.getByText("Do not enter real personal information.")).toBeVisible();
  await expect(page.getByText("No applicants yet. Create the first one.")).toBeVisible();

  await page.getByRole("link", { name: "New applicant" }).first().click();
  await page.getByLabel("Name").fill(applicantName);
  await page.getByLabel("Position").fill("E2E-TEST Engineer");
  await page.getByLabel("Status").selectOption({ label: "In progress" });
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page).toHaveURL(/\/applicants\/\d+$/);
  await expect(page.getByText(applicantName).first()).toBeVisible();
  await expect(page.getByText("No interviews yet.")).toBeVisible();

  await page.getByRole("link", { name: "New interview" }).first().click();
  await page.getByLabel("Interviewer").fill(interviewer);
  await page.getByLabel("Notes").fill(notes);
  await expect(page.getByText(`${notes.length} / 10000`)).toBeVisible();
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page).toHaveURL(/\/interviews\/\d+\/evaluation$/);

  // AI draft (AI_MOCK=true): the screen shows the fixed sheet of src/lib/ai/mocks/draft-evaluation.ts
  await expect(page.getByText("Press AI draft to create a sheet.")).toBeVisible();
  await page.getByRole("button", { name: "AI draft" }).click();
  await expect(page.getByLabel("Summary", { exact: true })).toHaveValue(mockDraftOutput.summary);
  const criteriaIds = ["communication", "skills", "problemSolving", "motivation"];
  for (const [index, id] of criteriaIds.entries()) {
    const expected = mockDraftOutput.criteria[index];
    await expect(page.locator(`#${id}-score`)).toHaveValue(String(expected.score));
    await expect(page.locator(`#${id}-comment`)).toHaveValue(expected.comment);
  }
  await expect(page.locator("#strengths")).toHaveValue(mockDraftOutput.strengths.join("\n"));
  await expect(page.locator("#concerns")).toHaveValue(mockDraftOutput.concerns.join("\n"));
  await expect(page.locator("#recommendation")).toHaveValue(mockDraftOutput.recommendation);
  await expect(page.getByText("This is only a draft. The final decision is yours.")).toBeVisible();
  const check = mockDraftOutput.checks[0];
  await expect(page.getByText("Personality judgment")).toBeVisible();
  await expect(page.getByText(check.sentence)).toBeVisible();
  await expect(page.getByText(check.reason)).toBeVisible();

  // Save, reload, and the saved sheet is the same
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Summary", { exact: true })).toHaveValue(mockDraftOutput.summary);
  await expect(page.locator("#recommendation")).toHaveValue(mockDraftOutput.recommendation);
  await expect(page.getByRole("button", { name: "Delete sheet" })).toBeVisible();

  await page.getByRole("link", { name: "Back to applicant" }).click();
  await expect(page.getByText(interviewer)).toBeVisible();
  await expect(page.getByText("Evaluated", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Save evaluations of at least 2 interviews to compare them."),
  ).toBeVisible();

  // A second saved sheet shows the comparison table
  await page.getByRole("link", { name: "New interview" }).first().click();
  await page.getByLabel("Interviewer").fill(interviewer);
  await page.getByLabel("Notes").fill(notes);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\/interviews\/\d+\/evaluation$/);
  await page.getByRole("button", { name: "AI draft" }).click();
  await expect(page.getByLabel("Summary", { exact: true })).toHaveValue(mockDraftOutput.summary);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  await page.getByRole("link", { name: "Back to applicant" }).click();
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.getByText("Recommendation").first()).toBeVisible();

  await page.goto("/");
  await expect(page.getByText(applicantName)).toBeVisible();
  await expect(page.getByText("E2E-TEST Engineer")).toBeVisible();
  await expect(
    page.getByRole("link", { name: applicantName }).getByText("In progress"),
  ).toBeVisible();

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login$/);
});
