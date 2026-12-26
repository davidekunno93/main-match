import { matchPath } from 'react-router-dom';
import { PATHS } from '@/constants/routes';
import { isPhone } from '@/utils/isPhone';
import type { router as appRouter } from './index';

/**
 * A phone that scans the QR code starts on the playlink, so its back button would close the site without
 * asking. Putting the home screen behind it lets the page ask first. Call before rendering.
 */
export const addHomeBehindPlaylink = async (router: typeof appRouter) => {
    const { location } = router.state;
    // "default" means the first page of a visit. A refresh keeps the key it already had.
    if (location.key !== 'default' || !matchPath(PATHS.PLAY, location.pathname) || !isPhone()) return;
    await router.navigate(PATHS.HOME, { replace: true });
    await router.navigate(location);
};
