import { expect, test } from "@playwright/test";
import { fillCoachFormManual, fillYPFormManual, makeUid } from "../utils";

test.describe("submit registration forms", () => {
    test("YP registration submission", async ({ page }) => {
        const uid = makeUid();
        const firstName = `YP-${uid}-F`;
        const lastName = `YP-${uid}-L`;
        const email = `${uid}@ypcep.org`;

        await test.step("Submit YP Registration", async () => {
            await page.goto("/young-professionals-registration");

            const title = page.getByTestId("registration-form-title");
            await expect(title).toHaveText("Young Professionals Registration Form");

            await fillYPFormManual(page, { firstName, lastName, email });

            // Check for success.
            await expect(page.getByTestId("form-error")).toBeHidden();
            await expect(page).toHaveURL(/\/register-success$/);
            await expect(page.getByTestId("registration-success")).toBeVisible();
        });
    });

    test("Coach registration submission", async ({ page }) => {
        const uid = makeUid();
        const firstName = `Coach-${uid}-F`;
        const lastName = `Coach-${uid}-L`;
        const email = `${uid}@coach.org`;

        await test.step("Submit Coach Registration", async () => {
            await page.goto("/coaches-registration");

            const title = page.getByTestId("registration-form-title");
            await expect(title).toHaveText("Coaches/Mentors Registration Form");

            await fillCoachFormManual(page, { firstName, lastName, email });

            // Check for success.
            await expect(page.getByTestId("form-error")).toBeHidden();
            await expect(page).toHaveURL(/\/register-success$/);
            await expect(page.getByTestId("registration-success")).toBeVisible();
        });
    });
});
