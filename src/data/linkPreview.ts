// The image a link to any Section shows when it is shared, on LinkedIn for example.
import { identity } from './profile';

/** The size LinkedIn and other sites show a Link preview image at, so it is never cropped. */
export const LINK_PREVIEW_IMAGE_SIZE = { width: 1200, height: 630 } as const;

export interface LinkPreviewImage {
    /** Its path under `public/`, a PNG of LINK_PREVIEW_IMAGE_SIZE. */
    readonly path: string;
    /** Alt text for the image. */
    readonly description: string;
}

/**
 * The Photo beside my name, job title and Focus areas. A static file rendered from the Photo: when any of them
 * changes, render it again.
 */
export const linkPreviewImage: LinkPreviewImage = {
    path: '/link-preview.png',
    description: `${identity.photo.description}, beside the headline “${identity.name}, ${identity.headline}”`,
};
