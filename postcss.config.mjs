import { join } from 'node:path';
import postcssGlobalData from '@csstools/postcss-global-data';
import postcssCustomMedia from 'postcss-custom-media';

export default {
    plugins: [
        postcssGlobalData({ files: [join(import.meta.dirname, 'src/styles/breakpoints.css')] }),
        postcssCustomMedia(),
    ],
};
