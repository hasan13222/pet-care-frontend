import moment from "moment";

/** True when editor HTML has nothing to show, such as "<p><br></p>". */
export const isBlankHtml = (html: string) =>
  !/<img\b/i.test(html) &&
  html.replace(/<[^>]*>|&nbsp;/g, "").trim() === "";

/**
 * Cleans up editor HTML before it is saved. Quill 2 writes every space as
 * "&nbsp;", so lines would not wrap, and blank lines as "<p></p>", which
 * browsers do not show.
 */
export const toSavedHtml = (html: string) =>
  html.replace(/&nbsp;/g, " ").replace(/<p><\/p>/g, "<p><br></p>");

/** Empty when there is no date: moment would show the current time instead. */
export const formatDateTime = (date?: string) =>
  date ? moment(date).format("MMM D, YYYY, h:mm a") : "";

/** An older profile form saved missing values as the text "undefined". */
export const profileText = (value?: string | null) =>
  !value || value === "undefined" || value === "null" ? "" : value;
