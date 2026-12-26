// Build settings. Set these in the environment when you host your own copy.

/** Where the site lives. Used for canonical links, previews and the sitemap. */
export const SITE_URL = (process.env.SITE_URL || 'https://tap2upi.pavitra.dev').replace(/\/$/, '');

/** Where people can report a misused pay link. Leave empty to publish no address. */
export const REPORT_EMAIL = (process.env.REPORT_EMAIL || '').trim();

export const REPO_URL = 'https://github.com/pavitra14/tap2upi';
