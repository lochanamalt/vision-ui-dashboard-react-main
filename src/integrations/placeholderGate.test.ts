import { describe, expect, it } from 'vitest';
import { placeholder } from '../lib/util/placeholder';
import { judgePlaceholders } from './placeholderGate';

const contentWithPlaceholder = { identity: { photo: placeholder('Photo not supplied yet') } };

describe('judgePlaceholders', () => {
    it('fails a build whose content holds a Placeholder, listing each one', () => {
        const verdict = judgePlaceholders(contentWithPlaceholder, { isAllowingPlaceholders: false });

        expect(verdict).toMatchObject({
            outcome: 'fail',
            message: expect.stringContaining('identity.photo: Photo not supplied yet'),
        });
    });

    it('only warns about the Placeholders when they are allowed', () => {
        const verdict = judgePlaceholders(contentWithPlaceholder, { isAllowingPlaceholders: true });

        expect(verdict).toMatchObject({
            outcome: 'warn',
            message: expect.stringContaining('identity.photo: Photo not supplied yet'),
        });
    });

    it('passes content with no Placeholders, whether or not they are allowed', () => {
        const content = { identity: { name: 'Lochana' } };

        expect(judgePlaceholders(content, { isAllowingPlaceholders: false })).toEqual({ outcome: 'pass' });
        expect(judgePlaceholders(content, { isAllowingPlaceholders: true })).toEqual({ outcome: 'pass' });
    });
});
