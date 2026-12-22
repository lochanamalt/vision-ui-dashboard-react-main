import type { AstroIntegration } from 'astro';
import { describePlaceholders, findPlaceholders } from '../lib/util/placeholder';

export interface PlaceholderGateOptions {
    /**
     * Lets a build through with Placeholders, warning about each one, so CI can smoke-test incomplete content.
     * Deploys must never set it.
     */
    readonly isAllowingPlaceholders: boolean;
}

export type PlaceholderVerdict =
    { readonly outcome: 'pass' } | { readonly outcome: 'warn' | 'fail'; readonly message: string };

/** Decides whether a build of this content may go ahead, and what to report about its Placeholders. */
export const judgePlaceholders = (content: unknown, options: PlaceholderGateOptions): PlaceholderVerdict => {
    const found = findPlaceholders(content);
    if (found.length === 0) {
        return { outcome: 'pass' };
    }
    if (options.isAllowingPlaceholders) {
        return { outcome: 'warn', message: `Building with Placeholders allowed. ${describePlaceholders(found)}` };
    }
    return {
        outcome: 'fail',
        message: `${describePlaceholders(found)}\nReplace each one with the real fact before a production build.`,
    };
};

/** Fails `astro build` when the content holds any Placeholder, listing each one. */
export const placeholderGate = (content: unknown, options: PlaceholderGateOptions): AstroIntegration => ({
    name: 'placeholder-gate',
    hooks: {
        'astro:build:start': ({ logger }) => {
            const verdict = judgePlaceholders(content, options);
            if (verdict.outcome === 'warn') {
                logger.warn(verdict.message);
            }
            if (verdict.outcome === 'fail') {
                throw new Error(verdict.message);
            }
        },
    },
});
