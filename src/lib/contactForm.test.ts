import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { submitContactForm, WEB3FORMS_ENDPOINT, type Fetch } from './contactForm';

const HTTP_OK = 200;
const HTTP_BAD_REQUEST = 400;

const buildFields = (): FormData => {
    const fields = new FormData();
    fields.set('name', 'Ada');
    fields.set('email', 'ada@example.com');
    fields.set('message', 'Hello');
    return fields;
};

const replyWith = (body: string, status = HTTP_OK): Fetch => vi.fn(async () => new Response(body, { status }));

describe('submitContactForm', () => {
    let consoleError: MockInstance<typeof console.error>;

    // A failure is logged, which would otherwise clutter the test output.
    beforeEach(() => {
        consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        consoleError.mockRestore();
    });

    it('posts the fields to Web3Forms, asking for a JSON reply', async () => {
        const fetchFromNetwork = replyWith(JSON.stringify({ success: true }));
        const fields = buildFields();

        await submitContactForm(fields, fetchFromNetwork);

        expect(fetchFromNetwork).toHaveBeenCalledWith(WEB3FORMS_ENDPOINT, {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body: fields,
        });
    });

    it('reports the message sent when Web3Forms confirms it', async () => {
        expect(await submitContactForm(buildFields(), replyWith(JSON.stringify({ success: true })))).toBe('sent');
    });

    it('reports failure when Web3Forms says it failed', async () => {
        const reply = JSON.stringify({ success: false, message: 'Invalid access key' });

        expect(await submitContactForm(buildFields(), replyWith(reply))).toBe('failed');
    });

    it('logs the reason Web3Forms gives for a failure', async () => {
        const reply = JSON.stringify({ success: false, message: 'Invalid access key' });

        await submitContactForm(buildFields(), replyWith(reply, HTTP_BAD_REQUEST));

        expect(consoleError).toHaveBeenCalledWith('Contact form not sent. Web3Forms answered 400: Invalid access key');
    });

    it('logs nothing when the message is sent', async () => {
        await submitContactForm(buildFields(), replyWith(JSON.stringify({ success: true })));

        expect(consoleError).not.toHaveBeenCalled();
    });

    it('reports failure on an error status, even if the body claims success', async () => {
        const reply = JSON.stringify({ success: true });

        expect(await submitContactForm(buildFields(), replyWith(reply, HTTP_BAD_REQUEST))).toBe('failed');
    });

    it('reports failure when the reply is not JSON', async () => {
        expect(await submitContactForm(buildFields(), replyWith('<html>Bad gateway</html>'))).toBe('failed');
    });

    it('reports failure when the network request fails', async () => {
        const fetchFromNetwork: Fetch = vi.fn(async () => {
            throw new TypeError('Failed to fetch');
        });

        expect(await submitContactForm(buildFields(), fetchFromNetwork)).toBe('failed');
    });
});
