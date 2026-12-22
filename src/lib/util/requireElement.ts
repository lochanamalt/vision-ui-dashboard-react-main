/**
 * Returns the element a script looked up, or fails loudly when the markup lacks it, rather than leaving a control that
 * silently does nothing.
 *
 * @param owner What the script wires up, for example "Tag filter"; it starts the error message.
 * @param description What the owner is missing, for example "its count".
 */
export const requireElement = <Found extends Element>(
    element: Found | null,
    owner: string,
    description: string,
): Found => {
    if (!element) {
        throw new Error(`${owner} is missing ${description}.`);
    }
    return element;
};
