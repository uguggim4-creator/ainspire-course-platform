/**
 * Local editing is off in any production build and unless CONTENT_EDIT=1. Apart from
 * lib/edit.ts so the root layout can ask without pulling its file access into every page.
 */
export const editEnabled = () => process.env.NODE_ENV !== 'production' && process.env.CONTENT_EDIT === '1';
