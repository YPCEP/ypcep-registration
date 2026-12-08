import { expect, Page } from "@playwright/test";
import path from "path";

const makeUid = () => Math.random().toString(36).slice(0, 6);

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Resolves a form field by its label. The label's `for` attribute is used to find the associated
 * input, select, or textarea, so this does not depend on DOM nesting or input type.
 */
const getFormField = async (page: Page, fieldName: string) => {
    const label = page
        .locator("label")
        .filter({ hasText: new RegExp(`^${escapeRegExp(fieldName)}\\*?$`) })
        .first();
    await expect(label).toBeVisible();

    const fieldId = await label.getAttribute("for");
    if (!fieldId) {
        throw new Error(`The label "${fieldName}" does not have a for attribute.`);
    }

    const field = page.locator(`[id="${fieldId}"]`);
    await expect(field).toBeVisible();
    return field;
};

/**
 * Selects the first real option of a select field, waiting for async options to load.
 */
const selectFirstOption = async (page: Page, fieldName: string) => {
    const field = await getFormField(page, fieldName);
    await expect(field.locator("option").nth(1)).toHaveCount(1);
    await field.selectOption({ index: 1 });
};

/**
 * Attaches the resume fixture to the form's file field.
 */
const uploadResume = async (page: Page) => {
    // The PDF fixture used whenever a registration form asks for a resume.
    const resumeFixturePath = path.resolve(__dirname, "../fixtures/resume.pdf");

    const field = await getFormField(page, "Resume");
    await field.setInputFiles(resumeFixturePath);

    // Make sure the browser actually attached the file before submitting.
    const fileCount = await field.evaluate((input: HTMLInputElement) => input.files?.length ?? 0);
    expect(fileCount, "Expected the resume to be attached to the form").toBe(1);
};

const fillYPFormManual = async (page: Page, data: any = {}) => {
    const uid = makeUid();
    const firstName = data.firstName || "YP-First";
    const lastName = data.lastName || "YP-Last";
    const email = data.email || `${uid}@ypcep.org`;

    // Personal Information Section
    await selectFirstOption(page, "Industry of Interest");
    await selectFirstOption(page, "Region");
    await selectFirstOption(page, "Program(s) Applying For");
    await (await getFormField(page, "First Name")).fill(firstName);
    await (await getFormField(page, "Last Name")).fill(lastName);
    await (await getFormField(page, "Email")).fill(email);
    await (await getFormField(page, "Phone")).fill("555-123-4567");
    await selectFirstOption(page, "Gender");
    await (await getFormField(page, "Year of Birth")).fill("1998");

    // Address Section
    await (await getFormField(page, "City")).fill("Codeville");
    await (await getFormField(page, "State/Province/Region")).fill("Testopia");
    await selectFirstOption(page, "Country");

    // Education Section
    await (await getFormField(page, "Languages")).fill("English, Spanish");
    await selectFirstOption(page, "Education Level");
    await selectFirstOption(page, "Employment Status");
    await (await getFormField(page, "Est. Graduation Date")).fill("2020-05-10");

    // Essay Section
    await (await getFormField(page, "Interest")).fill("val_interest");
    await (await getFormField(page, "Short Essay")).fill("This program will provide invaluable mentorship.");

    // Upload a resume, since the public form allows an optional PDF resume.
    await uploadResume(page);

    // LinkedIn
    await (await getFormField(page, "LinkedIn URL")).fill("https://www.linkedin.com/in/johndoe-example");

    // Signature Section
    await (await getFormField(page, "Signature")).fill(`${firstName} ${lastName}`);

    // Submit the form.
    const submitButton = page.getByTestId("form-submit-button");
    await expect(submitButton).toBeVisible();
    await submitButton.click();
};

const fillCoachFormManual = async (page: Page, data: any = {}) => {
    const uid = makeUid();
    const firstName = data.firstName || "Coach-First";
    const lastName = data.lastName || "Coach-Last";
    const email = data.email || `${uid}@coach.org`;

    // Personal Information Section
    await selectFirstOption(page, "Industry of Interest");
    await selectFirstOption(page, "Region");
    await selectFirstOption(page, "Register As");
    await (await getFormField(page, "First Name")).fill(firstName);
    await (await getFormField(page, "Last Name")).fill(lastName);
    await (await getFormField(page, "Email")).fill(email);
    await (await getFormField(page, "Phone")).fill("555-987-6543");
    await selectFirstOption(page, "Gender");
    await (await getFormField(page, "Year of Birth")).fill("1985");

    // Address Section
    await (await getFormField(page, "City")).fill("Guidance");
    await (await getFormField(page, "State/Province/Region")).fill("Leadshire");
    await selectFirstOption(page, "Country");

    // Employment Info Section
    await (await getFormField(page, "Languages")).fill("English, French");
    await selectFirstOption(page, "Work Situation");
    await (await getFormField(page, "Company")).fill("Global Corp Inc.");
    await (await getFormField(page, "Years Employed")).fill("10");

    // Upload a resume, since the public form allows an optional PDF resume.
    await uploadResume(page);

    // Signature Section
    await (await getFormField(page, "Signature")).fill(`${firstName} ${lastName}`);

    // Submit the form.
    const submitButton = page.getByTestId("form-submit-button");
    await expect(submitButton).toBeVisible();
    await submitButton.click();
};

export { fillCoachFormManual, fillYPFormManual, getFormField, makeUid, uploadResume };
