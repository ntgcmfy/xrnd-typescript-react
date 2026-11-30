import { expect, test } from "@playwright/test";

// The one flow shown in the presentation: sign up -> applicant list -> log out
test("signing up shows the applicant list, and the user can log out", async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;

  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);

  await page.getByRole("link", { name: "Create an account" }).click();
  await page.getByLabel("Name").fill("E2E Test");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password (at least 8 characters)").fill("password-1234");
  await page.getByRole("button", { name: "Sign up" }).click();

  await expect(page.getByRole("heading", { name: "Applicants" })).toBeVisible();
  await expect(page.getByText("Do not enter real personal information.")).toBeVisible();

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

// Task 1: after sign-up, add an applicant and an interview and see them in the lists
test("adds an applicant and an interview and shows them in the lists", async ({ page }) => {
  const stamp = Date.now();
  const applicantName = `E2E-TEST Applicant ${stamp}`;
  const interviewer = "E2E-TEST Interviewer";
  const notes = "E2E-TEST notes: test data only.";

  await page.goto("/signup");
  await page.getByLabel("Name").fill("E2E Test");
  await page.getByLabel("Email").fill(`e2e-${stamp}@example.com`);
  await page.getByLabel("Password (at least 8 characters)").fill("password-1234");
  await page.getByRole("button", { name: "Sign up" }).click();

  await expect(page.getByRole("heading", { name: "Applicants" })).toBeVisible();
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
  await page.getByRole("link", { name: "Back to applicant" }).click();
  await expect(page.getByText(interviewer)).toBeVisible();
  await expect(page.getByText("Not evaluated")).toBeVisible();

  await page.goto("/");
  await expect(page.getByText(applicantName)).toBeVisible();
  await expect(page.getByText("E2E-TEST Engineer")).toBeVisible();
  await expect(page.getByText("In progress")).toBeVisible();
});
