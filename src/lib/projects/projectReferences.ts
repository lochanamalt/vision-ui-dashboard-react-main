import type { Achievement, AchievementId } from '../../data/achievement';
import type { Project } from '../../data/project';
import type { Role, RoleId } from '../../data/role';
import { findAnchorHref } from '../sections/sections';

/** A link from a Project's card to the Role or Achievement it relates to. */
export interface ProjectReference {
    readonly label: string;
    /** Null while the Section it points at has no page yet. */
    readonly href: string | null;
}

/**
 * Links a Project to its Role on Experience, then to its Achievement on Achievements. Throws on an id that matches
 * nothing, so a dangling reference fails the build instead of shipping a broken link.
 */
export const resolveProjectReferences = (
    project: Pick<Project, 'id' | 'roleId' | 'achievementId'>,
    roles: readonly Role[],
    achievements: readonly Achievement[],
): ProjectReference[] => {
    const references: ProjectReference[] = [];
    if (project.roleId) {
        const role = findReferenced(roles, project.roleId, project.id, 'Role');
        references.push({ label: `${role.title}, ${role.organization}`, href: findAnchorHref('experience', role.id) });
    }
    if (project.achievementId) {
        const achievement = findReferenced(achievements, project.achievementId, project.id, 'Achievement');
        references.push({ label: achievement.title, href: findAnchorHref('achievements', achievement.id) });
    }
    return references;
};

const findReferenced = <Referenced extends { readonly id: RoleId | AchievementId }>(
    candidates: readonly Referenced[],
    id: Referenced['id'],
    projectId: string,
    kindName: string,
): Referenced => {
    const referenced = candidates.find((candidate) => candidate.id === id);
    if (!referenced) {
        throw new Error(`Project "${projectId}" refers to ${kindName} "${id}", which does not exist.`);
    }
    return referenced;
};
