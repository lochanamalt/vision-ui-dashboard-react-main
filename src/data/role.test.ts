import { describe, expect, it } from 'vitest';
import { formatDateRange, orderByStartDate } from '../lib/dateRange';
import { isRoleByProject, ROLE_KIND, roles } from './role';

describe('roles', () => {
    it('come out newest start date first: WSU, WSO2, DirectFN, Lanka Software Foundation, the WSO2 internship', () => {
        expect(orderByStartDate(roles).map(({ id }) => id)).toEqual(['wsu', 'wso2', 'directfn', 'lsf', 'wso2-intern']);
    });

    it('each have their own anchor', () => {
        const ids = roles.map(({ id }) => id);

        expect(new Set(ids).size).toBe(ids.length);
    });

    it('include exactly one volunteer Role, with the Lanka Software Foundation', () => {
        expect(roles.filter(({ kind }) => kind === ROLE_KIND.volunteer).map(({ id }) => id)).toEqual(['lsf']);
    });

    it('group the volunteer Role by project, newest first, each with its own years', () => {
        const volunteerRole = roles.find(({ id }) => id === 'lsf');
        const projects = volunteerRole && isRoleByProject(volunteerRole) ? volunteerRole.projects : [];

        expect(orderByStartDate(projects).map(({ name, dates }) => `${name} ${formatDateRange(dates)}`)).toEqual([
            'Elixir 2022 – 2023',
            'E-Pollbook 2020 – 2021',
        ]);
    });
});
