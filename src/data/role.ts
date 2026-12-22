// The Roles on the Experience timeline.
import { PRESENT, type DateRange } from '../lib/util/dateRange';
import type { Fact } from '../lib/util/placeholder';
import type { Technology } from './technology';

/** Each Role's anchor on the Experience page, which other Sections link to (for example `/experience#wsu`). */
export type RoleId = 'wsu' | 'codegen-senior' | 'codegen' | 'effective-solutions-intern' | 'ijse-intern';

/** A labelled line about a Role, such as its advisor, shown above its bullets. */
export interface RoleDetail {
    readonly label: string;
    readonly text: string;
}

/** A position I held at an organization, research or industry. */
export interface Role {
    readonly id: RoleId;
    readonly title: string;
    readonly organization: string;
    readonly location: Fact;
    /** The timeline orders Roles by these, newest start first, so the order below does not matter. */
    readonly dates: DateRange;
    /** Labelled lines worded as the CV words them, shown before the bullets. */
    readonly details?: readonly RoleDetail[];
    /** Worded as the CV words them. */
    readonly bullets: readonly Fact[];
    /** Left out where the CV names none. */
    readonly techStack?: Fact<readonly Technology[]>;
}

export const roles: readonly Role[] = [
    {
        id: 'wsu',
        title: 'Graduate Research Assistant',
        organization: 'Phenomics Lab, Department of Biological Systems Engineering, WSU',
        location: 'Pullman, WA',
        dates: { start: { year: 2024, month: 1 }, end: PRESENT },
        details: [
            { label: 'Advisor', text: 'Sindhuja Sankaran (Ph.D.)' },
            { label: 'Dissertation focus', text: 'IoT-based sensor systems in agricultural applications.' },
        ],
        bullets: [
            'Built and deployed an IoT multi-modal sensing system integrated with lightweight deep learning models ' +
                '(YOLO, MobileNetV2-DeepLabV3+ models) for continuous, high-throughput field phenotyping in wheat ' +
                'breeding programs. (wheat-lens.azurewebsites.net)',
            'Developed and deployed a LiDAR-based sensing system with a 3D point cloud processing pipeline for ' +
                'automated early detection of potato diseases in commercial storage facilities, detecting all ' +
                'sinkages due to possible rot.',
            'Evaluation of the IoT-based sensing system for its applications in a grower field for real-time ' +
                'monitoring and as a decision support tool. [Ongoing]',
            'ChickPeaAI: Development of a computer vision-based system utilizing an automated ground robot for ' +
                'accurate chickpea pod detection and trait extraction. [Ongoing]',
            'Maintenance and feature development of an Android application designed to measure the length-to-width ' +
                'ratio of potato tubers using image processing and machine learning. [Ongoing]',
            'Working toward early detection of potato diseases using machine learning and volatile biomarkers ' +
                'collected by Field Asymmetric Ion Mobility Spectrometry. [Upcoming]',
            'Conducted multispectral and thermal data collection flights as a certified drone pilot, managing ' +
                'autonomous flight planning and sensor payloads for field phenotyping.',
            'Outdoor field experience: Installed and maintained IoT camera nodes in agricultural fields, tested LiDAR ' +
                'systems at commercial potato facilities, and collected volatile organic compound (VOC) samples from ' +
                'potato rot spots in storage units.',
        ],
    },
    {
        id: 'codegen-senior',
        title: 'Senior Software Engineer',
        organization: 'CodeGen International',
        location: 'Sri Lanka',
        dates: { start: { year: 2022, month: 7 }, end: { year: 2023, month: 7 } },
        bullets: [
            'Designed and implemented features in 5 products across 3 domains: education, web conferencing, and ' +
                'logistics.',
            'Completed designing, developing, and launching of vehicle delivery driver assigning system as a solution ' +
                'to minimize travel costs.',
            'Designed and developed authentication and authorization flows.',
            'Engaged in client interactions and created solutions to meet client requirements.',
            'Performed deployments of web applications on GCP App Engine and Compute Engine.',
            'Tested and monitored the performance of systems using JMeter and Grafana.',
        ],
        techStack: ['Java EE', 'Angular', 'TypeScript', 'Spring Boot', 'Google Cloud'],
    },
    {
        id: 'codegen',
        title: 'Software Engineer',
        organization: 'CodeGen International',
        location: 'Sri Lanka',
        dates: { start: { year: 2020, month: 7 }, end: { year: 2022, month: 6 } },
        bullets: [
            'Collaborated on developing features in 2 products, including a learning management system for ' +
                'universities, and a service for conducting exams.',
            'Engineered an efficient appointment scheduling solution for individuals and organizations.',
            'Engaged in agile development processes, including design, planning, and estimation tasks.',
        ],
        techStack: ['Java EE', 'Angular', 'JavaScript', 'Spring Boot', 'MySQL'],
    },
    {
        id: 'effective-solutions-intern',
        title: 'Intern Software Engineer',
        organization: 'Effective Solutions',
        location: 'Sri Lanka',
        dates: { start: { year: 2019, month: 1 }, end: { year: 2019, month: 4 } },
        bullets: [
            'Performed database migration tasks using MySQL',
            'Contributed to the development of a sales management system for Ceylon Chocolates Ltd using Node.js.',
        ],
        techStack: ['Node.js', 'HTML', 'JavaScript', 'MySQL', 'Bitbucket'],
    },
    {
        id: 'ijse-intern',
        title: 'Intern Software Engineer',
        organization: 'Institute of Java and Software Engineering',
        location: 'Sri Lanka',
        dates: { start: { year: 2017, month: 11 }, end: { year: 2018, month: 3 } },
        bullets: [
            'Developed an online game using HTML, CSS, and JavaScript.',
            'Collaborated on developing a point-of-sales system, which involved creating both a standalone ' +
                'application and a web application using Java, Hibernate, and PHP.',
        ],
        techStack: ['Java', 'Hibernate', 'HTML', 'CSS', 'JavaScript', 'MySQL'],
    },
];
