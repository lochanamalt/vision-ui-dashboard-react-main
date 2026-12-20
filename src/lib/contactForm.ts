/** Where the Contact form posts, both natively with JavaScript off and from the page with it on. */
export const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

export type SubmissionOutcome = 'sent' | 'failed';

export type Fetch = (url: string, init: RequestInit) => Promise<Response>;

/** What Web3Forms answers, as far as the Contact form relies on it. */
interface Web3FormsReply {
    readonly success: boolean;
    readonly message?: string;
}

const isWeb3FormsReply = (reply: unknown): reply is Web3FormsReply =>
    typeof reply === 'object' && reply !== null && 'success' in reply && typeof reply.success === 'boolean';

const describeFailure = (status: number, reply: unknown): string => {
    const reason = isWeb3FormsReply(reply) && reply.message ? reply.message : 'no reason given';
    return `Web3Forms answered ${status}: ${reason}`;
};

/**
 * Sends the Contact form's fields to Web3Forms. Never throws: a network error, an error status, a reply that is not
 * JSON and a reply that reports failure all mean the message did not arrive, and the sender is told so the same way.
 * The reason is logged to the console, where it is the only clue to a fault such as a revoked access key.
 */
export const submitContactForm = async (
    fields: FormData,
    fetchFromNetwork: Fetch = (url, init) => fetch(url, init),
): Promise<SubmissionOutcome> => {
    try {
        const response = await fetchFromNetwork(WEB3FORMS_ENDPOINT, {
            method: 'POST',
            // Without it Web3Forms answers with its HTML success page, as it does for a native post.
            headers: { Accept: 'application/json' },
            body: fields,
        });
        const reply: unknown = await response.json();
        if (response.ok && isWeb3FormsReply(reply) && reply.success) {
            return 'sent';
        }
        console.error(`Contact form not sent. ${describeFailure(response.status, reply)}`);
        return 'failed';
    } catch (error) {
        console.error('Contact form not sent.', error);
        return 'failed';
    }
};
