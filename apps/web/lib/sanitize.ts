import DOMPurify from "isomorphic-dompurify";

/**
 * Cleans admin-written rich text before it reaches a page. Call it from server code only (the
 * catalog loaders): importing DOMPurify into a Client Component makes it read `new Date()` while
 * prerendering, which Cache Components rejects.
 */
export const sanitizeHtml = (html: string) => DOMPurify.sanitize(html);
