import { expect, test, type Page, type Route } from '@playwright/test';
import { CONTACT_FORM_SETTINGS, EMAIL_ADDRESS } from '../src/data/contact';
import { WEB3FORMS_ENDPOINT } from '../src/lib/contactForm/contactForm';
import { isPlaceholder } from '../src/lib/util/placeholder';

/** The access key as the form posts it: empty while it is still a Placeholder. */
const POSTED_ACCESS_KEY = isPlaceholder(CONTACT_FORM_SETTINGS.accessKey) ? '' : CONTACT_FORM_SETTINGS.accessKey;

// Every test intercepts Web3Forms, so no test ever sends a real message.
const SENDER = { name: 'Ada Lovelace', email: 'ada@example.com', message: 'Are you open to a chat about a role?' };

const fillContactForm = async (page: Page): Promise<void> => {
    const form = page.getByRole('form', { name: 'Contact form' });
    await form.getByRole('textbox', { name: 'Name', exact: true }).fill(SENDER.name);
    await form.getByRole('textbox', { name: 'Email', exact: true }).fill(SENDER.email);
    await form.getByRole('textbox', { name: 'Message', exact: true }).fill(SENDER.message);
};

const replyJson = (route: Route, status: number, body: object): Promise<void> =>
    route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

test.describe('Contact form', () => {
    test('sends the message with the fixed subject and sender name, then confirms and clears', async ({ page }) => {
        let postedFields: string | null = null;
        await page.route(WEB3FORMS_ENDPOINT, async (route) => {
            postedFields = route.request().postData();
            await replyJson(route, 200, { success: true, message: 'Email sent successfully!' });
        });
        await page.goto('/contact');
        await fillContactForm(page);

        await page.getByRole('button', { name: 'Send Message' }).click();

        await expect(page.getByRole('status').filter({ hasText: 'Thanks, your message was sent.' })).toBeVisible();
        await expect(page.getByRole('textbox', { name: 'Message', exact: true })).toHaveValue('');
        for (const value of [
            `name="access_key"\r\n\r\n${POSTED_ACCESS_KEY}\r\n`,
            CONTACT_FORM_SETTINGS.subject,
            SENDER.email,
            SENDER.message,
        ]) {
            expect(postedFields).toContain(value);
        }
    });

    test('offers the email link instead of Web3Forms’ own message when sending fails', async ({ page }) => {
        await page.route(WEB3FORMS_ENDPOINT, (route) =>
            replyJson(route, 400, { success: false, message: 'Invalid access key' }),
        );
        await page.goto('/contact');
        await fillContactForm(page);

        await page.getByRole('button', { name: 'Send Message' }).click();

        const status = page.getByRole('status').filter({ hasText: "Couldn't send your message." });
        await expect(status.getByRole('link', { name: EMAIL_ADDRESS })).toHaveAttribute(
            'href',
            `mailto:${EMAIL_ADDRESS}`,
        );
        await expect(status).not.toContainText('Invalid access key');
        // The message is kept, so the sender can copy it into an email.
        await expect(page.getByRole('textbox', { name: 'Message', exact: true })).toHaveValue(SENDER.message);
    });

    test('offers the email link when the network request fails', async ({ page }) => {
        await page.route(WEB3FORMS_ENDPOINT, (route) => route.abort('internetdisconnected'));
        await page.goto('/contact');
        await fillContactForm(page);

        await page.getByRole('button', { name: 'Send Message' }).click();

        await expect(page.getByRole('status').filter({ hasText: "Couldn't send your message." })).toBeVisible();
    });

    test.describe('with JavaScript off', () => {
        test.use({ javaScriptEnabled: false });

        test('posts the form to Web3Forms itself', async ({ page }) => {
            const posted = page.waitForRequest(WEB3FORMS_ENDPOINT);
            await page.route(WEB3FORMS_ENDPOINT, (route) =>
                route.fulfill({ status: 200, contentType: 'text/html', body: '<p>Success</p>' }),
            );
            await page.goto('/contact');
            await fillContactForm(page);

            await page.getByRole('button', { name: 'Send Message' }).click();

            const request = await posted;
            expect(request.method()).toBe('POST');
            expect(request.postData()).toContain(`access_key=${encodeURIComponent(POSTED_ACCESS_KEY)}`);
        });
    });
});
