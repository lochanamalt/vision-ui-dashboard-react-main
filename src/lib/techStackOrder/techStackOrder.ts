import { TECHNOLOGY_CATEGORIES, TECHNOLOGY_CATEGORY, type Technology } from '../../data/technology';

const rankCategory = (technology: Technology): number => TECHNOLOGY_CATEGORIES.indexOf(TECHNOLOGY_CATEGORY[technology]);

/**
 * Groups a tech stack by category, in the same order on every card: languages, libraries, databases, cloud platforms,
 * then tools. Technologies in the same category keep the order the content gives them.
 */
export const orderTechStack = (technologies: readonly Technology[]): Technology[] =>
    [...technologies].sort((first, second) => rankCategory(first) - rankCategory(second));
