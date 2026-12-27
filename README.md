# Clutch Federal Credit Union · account opening demo

A clickable replay of the account opening flow, branded for Clutch Federal Credit Union. Every screen is a frozen copy of the real
product's screens; the cart is live (add and remove accounts) and carries through to the end. It runs entirely
in the browser: no server, no backend, no network calls, nothing is sent anywhere.

**All data is made up.** The people, phone numbers, SSN digits, addresses, employers, balances and account numbers are
invented for the demo. Typed entries accept any value.

## Open it
Open the site's address (it ends in `/clutch-ao-demo/`). The **Demo Library** lists 8 paths, and links to the home page of this demo and the lending one, `/clutch-se-demo/`. One more, `r3a`
(existing member keeping their number), has no tile: it opens from the membership choice inside the existing member path.

## Use it
Prebuilt paths with made-up people. Every screen is a copy of the real flow. The cart is live: add or
remove accounts, set deposits, add a joint applicant or beneficiary, and it all carries through to the end. Type anything in the fields.
The youth account (`r7`) and the business account (`r8`) are the exceptions: their screens come one after another with the accounts already chosen, and their forms fill themselves when clicked.
Shortcuts, the same as in the lending demo: left and right arrows = previous or next screen; S = swap between the online side and the staff portal; \ or V = phone or desktop; H = show or
hide the control bar; G then L = leave the demo; O then A = online application; B then R = branch portal; R then C = Recommendations;
A then G = Activation Agent. Only here: B then C = branch Conversations, O then B = online banking. Hold ? = the shortcuts for the current screen.

**Digital** starts the online application on a desktop, and `\` switches it to a phone. **Staff** starts in the branch portal, where staff add or find the person and open the accounts.

## Show it as another credit union
Open **Change branding** on the Demo Library (it is one page for both demos, at `/clutch-se-demo/brand.html`), add a logo and a name, and every screen follows: colors, logos, names and the browser tab icon.
The main color and the white header logo are taken from the logo and can be changed. A start page photo and card pictures are optional.
Brands stay in the browser that made them; everyone else keeps seeing Clutch. **Download brand file** moves one to another computer.

## Bundles and eligibility
The Recommended tab offers bundles: two accounts opened together with one button.

| Person | Bundles |
|---|---|
| New members (Stephen, Natasha, Wanda, Peter) | New Member Rewards, Starter |
| Tony, keeping the current membership | Loyalty, Everyday Plus |
| Tony, opening a new membership | Fresh Start, Household Plus |

Nobody is asked how they qualify for membership: the applicant's ZIP code already answers it. The page can still be
opened from Edit on the review screen.

## Our own design
The Apple Pay sheet is drawn for this demo, since Apple's own window can't be captured. Nothing is charged.

The split-screen online banking setup ("Welcome to Clutch FCU") is a custom design for this demo. The product's own page is simpler.

The two debit card designs in the checking windows are the product's own setting, with pictures drawn for this demo. A credit union puts in its own.

## Where it came from
The account opening screens were captured from the real product code on 2026-12-23, in the Bossa design (the card screen on 2026-12-26). The bank sign-in,
ID check, direct deposit, online banking, lending and later staff screens are from the 2026-11-14 capture; staff opening accounts is from 2026-12-26. The capture
tools are in a separate private repo. The previous version of this demo is tagged `november-2026`.
