---
name: PTC
description: A calm, tidy feed of pet care tips and stories.
colors:
  primary: "#3a6496"
  primary-soft: "#e6eef6"
  secondary: "#d2a1d6"
  secondary-soft: "#f7ebf6"
  accent: "#a34d7b"
  background: "#f6f9fb"
  surface: "#ffffff"
  paragraph: "#0a1016"
  muted: "#51606f"
  line: "#d8e1ea"
  line-strong: "#74879a"
  danger: "#b42318"
typography:
  wordmark:
    fontFamily: "Geist Sans, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: "2rem"
  headline:
    fontFamily: "Geist Sans, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: "2rem"
  title:
    fontFamily: "Geist Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: "1.75rem"
  subtitle:
    fontFamily: "Geist Sans, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: "1.75rem"
  lead:
    fontFamily: "Geist Sans, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: "1.75rem"
  body:
    fontFamily: "Geist Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  body-sm:
    fontFamily: "Geist Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: "1.25rem"
  label:
    fontFamily: "Geist Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: "1.25rem"
  caption:
    fontFamily: "Geist Sans, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: "1rem"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  full: "9999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "rgb(58 100 150 / 0.9)"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.paragraph}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-outline-hover:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary}"
  button-link:
    textColor: "{colors.primary}"
    typography: "{typography.label}"
    padding: "8px 16px"
    height: "40px"
  button-destructive:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.paragraph}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
    height: "40px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "16px"
  chip-category:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  chip-premium:
    backgroundColor: "{colors.secondary-soft}"
    textColor: "{colors.accent}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  nav-item:
    textColor: "{colors.muted}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "40px"
  nav-item-active:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary}"
  comment:
    backgroundColor: "{colors.background}"
    textColor: "{colors.paragraph}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
---

# Design System: PTC

## Overview

**Creative North Star: "The Neighbourhood Noticeboard"**

PTC looks like a well-kept noticeboard shared by neighbours. Each post is a plain white card pinned to a pale blue-grey page, with a name, a date and a small label saying what kind of note it is. The board stays quiet so that the pets, tips and stories are what people notice.

The mood is calm, friendly and tidy. Calm comes from one family of cool, soft surfaces and a single blue for actions. Friendliness comes from people's pictures, orchid-ringed avatars, pet photographs and plain wording. Tidiness comes from thin borders, small corners and one card pattern used everywhere.

The system rejects cartoon pet clutter, pushy premium selling and clinical coldness. The one paw icon beside the wordmark is enough decoration, a locked post is labelled rather than advertised, and real pet pictures keep the cool palette from feeling sterile.

**Key Characteristics:**

- White bordered cards on a pale blue-grey page.
- Blue for actions and selection; orchid and mulberry only as small accents.
- One sans-serif family, with hierarchy from weight and small size steps.
- A narrow reading column of about 600px at every screen size.
- Navigation in the header on wide screens and in a labelled bottom bar on phones.

## Colors

Cool, soft neutrals with one working blue and a small touch of pink-purple.

### Primary

- **Collar Blue** (#3a6496): Buttons, links, the wordmark, active navigation, pressed likes and dislikes, and every focus ring. White text on it reaches 6.1:1.
- **Collar Blue Tint** (#e6eef6): Active and hovered navigation, selected actions, Tip and Story chips, follower counts, loading placeholders and the space behind images. Collar Blue text on it reaches 5.2:1.

### Secondary

- **Orchid** (#d2a1d6): The 2px ring around avatars, and text selection at half strength. It reaches only 2.1:1 on white, so it never carries text.
- **Orchid Tint** (#f7ebf6): The background of the Premium chip.

### Tertiary

- **Mulberry** (#a34d7b): Text and icon of the Premium chip, at 4.65:1 on Orchid Tint.

### Neutral

- **Morning Mist** (#f6f9fb): The page, comment bubbles and the editor toolbar.
- **Card White** (#ffffff): Cards, header, inputs, menus and dialogs. It is Tailwind's `white`; there is no project token called `surface`.
- **Ink** (#0a1016): Body text and headings, and the dialog backdrop at 60%.
- **Slate** (#51606f): Dates, counts, helper text and inactive navigation. It reaches 6.1:1 on Morning Mist.
- **Pale Line** (#d8e1ea): Borders of cards, menus and outline buttons, and dividers.
- **Field Line** (#74879a): Borders of inputs, selects and the text editor, at 3.7:1 on white. The Tailwind class is `border-line-strong`.
- **Warning Red** (#b42318): Form errors and delete actions.

### Named Rules

**The One Working Blue Rule.** Actions, links, selected states and focus use Collar Blue; deleting uses Warning Red. Tip and Story chips are the only blue labels that do nothing when pressed.

**The Quiet Premium Rule.** Premium is marked by one small Orchid Tint chip. Mulberry and Orchid Tint belong to it alone.

**The Ring, Not Text Rule.** Orchid is for rings and selection, never for text or icons.

## Typography

**Display Font:** Geist Sans (with system-ui, sans-serif)
**Body Font:** Geist Sans (with system-ui, sans-serif)

**Character:** One clean, neutral variable font does everything. It keeps the interface plain so that people's own writing sets the tone.

### Hierarchy

- **Wordmark** (700, 1.5rem, 2rem): "PTC" in the header only.
- **Headline** (600, 1.5rem, 2rem): Titles of account pages and message pages.
- **Title** (600, 1.25rem, 1.75rem): Profile names, user-list titles, and first-level headings inside a post.
- **Subtitle** (600, 1.125rem, 1.75rem): Dialog titles, "You May Follow", and lower headings inside a post.
- **Lead** (400, 1.125rem, 1.75rem): The sentence under the photo on account pages, up to 40 characters wide.
- **Body** (400, 1rem, 1.625): Post text. The reading column keeps lines to about 566px.
- **Small body** (400, 0.875rem, 1.25rem): Comments, helper text and summary numbers.
- **Label** (500, 0.875rem, 1.25rem): Buttons, form labels and post actions. Author names use the same size at 600.
- **Caption** (400, 0.75rem, 1rem): Dates and joined dates. Chips and the phone navigation use it at 500.

### Named Rules

**The Post Is the Largest Reading Text Rule.** In a feed card, post text is 1rem and everything around it is smaller.

**The Steady Numbers Rule.** Counts in profiles and summaries use tabular figures.

## Layout

The home page is centred at up to 1152px. From 1024px it has three columns: 280px for people to follow, up to 600px for the feed, and 170px for post numbers, with 24px gaps. Below that only the feed remains. Both side columns stick 89px from the top.

Other pages are a single column: 600px for explore and user lists, 632px for profiles including padding. Account pages use up to 1024px, with the photo beside the form from 1024px and above it on smaller screens.

Spacing follows a 4px base. Cards have 16px padding (20px for user lists, 24px for profile headers from 640px) and sit 20px apart. Related items are 8 to 12px apart. Page edges are 12px on phones and 16px from 640px; account pages use 16px throughout.

Breakpoints are 640px (navigation moves from the bottom bar to the header), 768px (toast width is limited to 420px) and 1024px (side columns and two-column account pages).

### Named Rules

**The Feed Keeps Its Width Rule.** Extra screen space goes to the side columns and margins, never to a feed column wider than 600px.

## Elevation & Depth

Page content is flat. Depth comes from white cards on Morning Mist with a 1px Pale Line border, and from Morning Mist comment bubbles inside those cards. Only things that open above the page have a shadow.

### Shadow Vocabulary

- **Menu** (`box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`): The account menu and select lists.
- **Overlay** (`box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`): Dialogs and toasts.

## Shapes

Corners are gently rounded and get smaller with the element: 8px for cards, dialogs and the account photo; 6px for buttons, inputs, menus, post images and comment bubbles; 4px for checkboxes and menu items. Avatars and chips are fully round.

Borders are 1px in Pale Line, or Field Line around form fields. Avatars have a 2px Orchid border. Lists inside a card are separated by 1px dividers instead of nested cards.

Icons are outlined, from Lucide: 16px in buttons and actions, 14px in chips, 20px in the phone navigation and 24px for the paw beside the wordmark.

## Components

### Buttons

Compact and plain, with the label doing the work.

- **Shape:** 6px corners. Heights are 40px by default, 36px small and 44px large.
- **Primary:** Collar Blue with white text and 8px 16px padding; hover drops the fill to 90%. Used for Post, Follow, Login and Signup.
- **Outline:** Card White with a Pale Line border; hover changes to Collar Blue Tint with Collar Blue text. Used for Unfollow, Cancel and second choices.
- **Link:** Collar Blue text, underlined on hover. Used for "See Full Content for $20", "Forgot Password?" and "Try again".
- **Destructive:** Warning Red with white text, for the final delete button in a dialog.
- **Icon:** 40px square with no fill, for editing (Slate) and deleting (Warning Red) a post; hover adds Collar Blue Tint.
- **Focus:** A 2px Collar Blue ring with a 2px white gap. Compact text and card actions use the ring without the gap.
- **Disabled:** 50% opacity and no pointer events, also while a request is running.

### Chips

Small labels that state what a post is; they are not buttons.

- **Tip and Story:** Collar Blue on Collar Blue Tint, with a lightbulb or an open book.
- **Premium:** Mulberry on Orchid Tint, with a check badge.
- **Shape:** Fully round, 2px 8px padding, 0.75rem at 500, with a 14px icon before the word.

### Cards

One card pattern holds posts, side columns, lists, forms and profiles.

- **Style:** Card White, 8px corners, 1px Pale Line border, no shadow, 16px padding.
- **Loading:** The same card with Collar Blue Tint bars that pulse only when motion is allowed.

### Inputs

- **Style:** Card White, 1px Field Line border, 6px corners, 40px high, with a Slate placeholder. Text is 1rem on phones and 0.875rem from 640px.
- **Focus:** A 2px Collar Blue ring with a 2px white gap.
- **Error:** The label, the input's border and the message below turn Warning Red.
- **File input:** A 36px Collar Blue Tint button with Collar Blue text.
- **Text editor:** A Morning Mist toolbar above a white writing area with the same border and corners. Hovered and active tools are Collar Blue.

### Navigation

- **Header:** White, sticky, 64px high, with a Pale Line border below. It holds the wordmark, links and the account menu.
- **Links from 640px:** 40px high with a 16px icon and label. Inactive links are Slate; active and hovered links are Collar Blue on Collar Blue Tint.
- **Phones:** A white bar fixed to the bottom with four equal 56px items, each a 20px icon above its label. The active item is Collar Blue without a tint. The bar leaves room for the device's safe area.

### Dialogs, menus and toasts

- **Dialog:** Card White, up to 512px wide, 24px padding and 8px corners, over an Ink backdrop at 60%. It fades and scales from 95% in 200ms.
- **Menu:** Card White with 6px corners, 4px padding and the Menu shadow. Items are 0.875rem with 4px corners; the current one is Collar Blue on Collar Blue Tint.
- **Toast:** Bottom right from 640px and at the top on phones. White with a Pale Line border for successes and failures alike, so the words say what happened. The Slate close button is always visible.
- **Reduced motion:** Dialogs, menus and toasts keep their fade and lose their movement.

### Post card

The noticeboard's pinned note, and the pattern the rest of the app follows. From top to bottom: a 40px avatar with author, date and Follow button; chips; post text and images; then Like, Dislike and Comments above the comments themselves.

- **Actions:** 40px high in Slate. Hovered and pressed actions use Collar Blue on Collar Blue Tint. The count comes before the word, and is hidden at zero.
- **Images:** 6px corners with an 8px gap. One image is up to 420px high; several form two columns, and with an odd number the first spans both.
- **Comments:** Morning Mist bubbles beside a 32px avatar. Reply, Edit and Delete are 0.75rem text buttons at least 28px high.
- **Locked post:** The preview, then "See Full Content for $20" as a link button, so the price is known before the card form opens. The card field uses Ink text, a Slate placeholder and Warning Red for errors.

## Do's and Don'ts

### Do:

- **Do** put page content in the standard card: white, 8px corners, 1px #d8e1ea border and 16px padding.
- **Do** use #3a6496 for actions, links, selected states and focus rings, and #b42318 for deleting.
- **Do** keep the 2px focus ring on every control.
- **Do** write a label beside or below navigation, chip and post-action icons, and give icon-only buttons an accessible name.
- **Do** keep the feed column at 600px or less.
- **Do** let real pet pictures bring the warmth.
- **Do** use the color tokens in `tailwind.config.ts` for new work.

### Don't:

- **Don't** outline a form field in #d8e1ea; it is too faint. Use #74879a.
- **Don't** add cartoon pet clutter: paw-print patterns, bone-shaped buttons or mascots around the content. The paw beside the wordmark is the only one.
- **Don't** sell premium pushily: no gold gradients, countdowns or loud banners around locked posts.
- **Don't** let the cool palette turn clinical: no sterile medical styling without pictures or people.
- **Don't** set text or icons in #d2a1d6.
- **Don't** use #a34d7b or #f7ebf6 for anything except Premium.
- **Don't** nest a bordered card inside another card; use dividers or a #f6f9fb bubble.
