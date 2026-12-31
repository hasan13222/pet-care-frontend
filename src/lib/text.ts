import moment from "moment";

/** True when editor HTML has nothing to show, such as "<p><br></p>". */
export const isBlankHtml = (html: string) =>
  !/<img\b/i.test(html) &&
  html.replace(/<[^>]*>|&nbsp;/g, "").trim() === "";

/** Empty when there is no date: moment would show the current time instead. */
export const formatDateTime = (date?: string) =>
  date ? moment(date).format("MM-DD-YY, h:mm:ss a") : "";

/** An older profile form saved missing values as the text "undefined". */
export const profileText = (value?: string | null) =>
  !value || value === "undefined" || value === "null" ? "" : value;
