// Ways to reach or follow me, as the CV lists them.
import { placeholder } from '../lib/util/placeholder';

/** A link with the text that names it. */
export interface Link {
    readonly label: string;
    readonly url: string;
}

export type ContactLinkKind = 'email' | 'linkedin' | 'github';

/**
 * The places that show only some Contact links: the Profile actions, and the Contact Section, which keeps to the
 * CV's own links.
 */
export type ContactLinkPlacement = 'profile-actions' | 'contact-section';

/** A way to reach or follow me elsewhere. */
export interface ContactLink extends Link {
    readonly kind: ContactLinkKind;
    /** The address or username, shown beside the label where there is room for it, as on the Contact Section. */
    readonly handle: string;
    /** Where it shows besides the side panel, which shows every Contact link. */
    readonly placements: readonly ContactLinkPlacement[];
}

export const EMAIL_ADDRESS = 'lochana.marasingha@wsu.edu';

/** In the order they are shown, in the side panel, the Contact Section and as Profile actions. */
export const contactLinks: readonly ContactLink[] = [
    {
        kind: 'email',
        label: 'Email',
        url: `mailto:${EMAIL_ADDRESS}`,
        handle: EMAIL_ADDRESS,
        placements: ['profile-actions', 'contact-section'],
    },
    {
        kind: 'linkedin',
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/in/lochana-marasinghe',
        handle: 'lochana-marasinghe',
        placements: ['profile-actions', 'contact-section'],
    },
    {
        kind: 'github',
        label: 'GitHub',
        url: 'https://github.com/lochanamalt',
        handle: 'lochanamalt',
        placements: ['profile-actions', 'contact-section'],
    },
];

/** Leads the Contact Section, above the Contact links. */
export const CONTACT_INTRO =
    'I’d be glad to hear about research collaborations, agricultural technology, or anything on this site. Send me a ' +
    'message here or reach out through the links below.';

/** What the Contact form sends to Web3Forms besides the sender's own fields. */
export const CONTACT_FORM_SETTINGS = {
    // Web3Forms designs the key to be public, as every visitor's browser sends it (ADR-0002).
    accessKey: placeholder('Web3Forms access key for Lochana’s inbox'),
    // A fixed subject and sender name, so every message is easy to filter in the inbox.
    subject: 'Personal site: new message',
    fromName: 'Personal site',
} as const;
