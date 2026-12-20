/** The grid most icons are drawn on, including every `simple-icons` mark. */
export const DEFAULT_ICON_GRID_SIZE = 24;

/** What an icon draws: one SVG path, either stroked or filled. */
export interface IconShape {
    /** SVG path data on a square grid of `gridSize`. */
    readonly path: string;
    /** Drawn with lines rather than filled. */
    readonly isStroked: boolean;
    /** The side of the square grid the path is drawn on; `DEFAULT_ICON_GRID_SIZE` unless stated. */
    readonly gridSize?: number;
    /** Thickens a filled mark whose lines are too thin to read at icon size, by also outlining it this wide. */
    readonly outlineWidth?: number;
}
