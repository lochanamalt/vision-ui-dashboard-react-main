// Ways to reach or follow me: from the Resume, plus Medium and Stack Overflow, which I supplied.

/** A link with the text that names it. */
export interface Link {
    readonly label: string;
    readonly url: string;
}

export type ContactLinkKind = 'email' | 'linkedin' | 'github' | 'medium' | 'stack-overflow';

/**
 * The places that show only some Contact links: the Profile actions, and the Contact Section, which keeps to the
 * Resume's own links.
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

export const EMAIL_ADDRESS = 'nipunsampath@gmail.com';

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
        url: 'https://www.linkedin.com/in/nipun-sampath',
        handle: 'nipun-sampath',
        placements: ['profile-actions', 'contact-section'],
    },
    {
        kind: 'github',
        label: 'GitHub',
        url: 'https://github.com/nipunsampath',
        handle: 'nipunsampath',
        placements: ['profile-actions', 'contact-section'],
    },
    {
        kind: 'medium',
        label: 'Medium',
        url: 'https://medium.com/@nipunsampath',
        handle: '@nipunsampath',
        placements: [],
    },
    {
        kind: 'stack-overflow',
        label: 'Stack Overflow',
        url: 'https://stackoverflow.com/users/7992142/nipun-thennakoon',
        handle: 'nipun-thennakoon',
        placements: ['profile-actions'],
    },
];

/** Leads the Contact Section, above the Contact links. */
export const CONTACT_INTRO =
    'I’m actively exploring full-time roles in AgTech and would love to connect. Send me a message here or reach out ' +
    'through any of the links below.';

/** What the Contact form sends to Web3Forms besides the sender's own fields. */
export const CONTACT_FORM_SETTINGS = {
    // Committed on purpose: Web3Forms designs the key to be public, as every visitor's browser sends it (ADR-0003).
    accessKey: '1fe0eda7-001b-4b03-bfd3-afa3f030ad42',
    // A fixed subject and sender name, so every message is easy to filter in the inbox.
    subject: 'Personal site: new message',
    fromName: 'Personal site',
} as const;
