# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary: everyday pet owners.** They browse the feed for tips and stories from other owners, and post now and then. When needs conflict, design decisions favour them.

**Also served:** authors who mark some of their posts as premium. Their needs come second to those of people reading the feed.

## Product Purpose

PTC is a social app where pet owners share tips and stories about caring for their pets, follow each other, comment, vote, and pay to unlock premium posts.

It is a portfolio project. Success means that employers or clients who try it see a polished, complete, working app.

## Positioning

Only pet care: a focused feed where posts are pet care tips or stories. General social networks mix pets with everything else.

## Operating Context

- Used in a browser, on phones and on wide screens.
- The home feed, explore, profiles, followers and following all need a login. A logged-out visitor, including a portfolio reviewer, sees the login page first.
- Main flows: sign up or log in, read the feed, find people to follow, like, dislike or comment, write a post, unlock a premium post.

## Capabilities and Constraints

- **Posts:** rich text and images. Each is a Tip or a Story, and either regular or premium. Authors can edit and delete their own.
- **Premium:** a locked post shows a preview. The reader pays $20 by card through Stripe, once per post; there is no subscription.
- **Following:** the feed asks readers to follow an author before opening that author's profile.
- **Feed:** loads more posts as the reader scrolls.
- **Deleted accounts:** their posts stay and show "Anonymous" as the author.
- **Images:** JPEG, PNG, GIF or WebP, at most 4 MB each.
- **Terminology:** Tip, Story, Premium, Like, Dislike, Followers, Following.
- **Backend:** a separate project. Work in this repository cannot add data or endpoints.
- **Unfinished:** the About and Contact pages only say that they are under development. Their content is undecided.

## Brand Commitments

- The name is **PTC**, short for **Pet Care**. The README's "Pet Care Service" is not the brand name.

## Evidence on Hand

- Live app: https://pet-care-frontend-brown.vercel.app
- Images: `src/assets/images/laughing-dog.jpg` (account pages) and `src/assets/images/man.png`.
- Description used in the app: "Share how you care for your pets, and get tips and stories from others."
- There are no testimonials, press, user numbers, case studies or expert credentials on hand. Do not invent any, and do not present authors as verified experts.

## Product Principles

1. **Reading comes first.** When needs conflict, browsing and reading the feed wins over authoring and earning features.
2. **Stay on pet care.** Features and copy serve tips and stories about caring for pets, not general social networking.
3. **Honest premium.** A locked post always shows its preview, price and pay-once terms before asking for a card.

## Accessibility & Inclusion

Meet WCAG 2.2 AA: readable contrast, full keyboard use, labelled controls and adequate touch targets.
