# Beit Shawarma's Google reviews

> How Beit Shawarma's Google reviews are read, answered and shown on this site. BASH Consulting runs it on [zer0-CMS](https://github.com/bamr87/zer0-CMS), the open-source platform BASH builds and uses: the platform reads every new review, drafts a reply in the restaurant's voice, and waits. Nothing is posted until someone at the restaurant approves that exact text. This page is the plan of record for the setup. What still needs the owner's answer is listed at the end.

## Where things stand (2026-11-26)

From public pages only, read signed out:

| Where | What it shows | How it was read |
| --- | --- | --- |
| Google Business Profile | 5.0 stars from 262 reviews; primary category Mediterranean restaurant; an "Order online" button | Google's public map embed. The same figures as the earlier note in [OWNER-REVIEW.md](OWNER-REVIEW.md). |
| Apple Maps | 100% from 16 ratings | Apple's place page |
| Postmates (Uber) | 4.2 from 22 ratings | The store page |
| Yelp, Tripadvisor, DoorDash, Uber Eats | Not read: each answered with a bot check | — |
| The old website | No link to any review | beitshawarma.com |

Google carries more than ten times the reviews of any other platform, so it is where an answer is seen most. One thing could not be counted signed out: how many reviews already have a reply from the owner, and how recent the newest one is. Google shows signed-out visitors a limited view with no review list. Whoever manages the profile can see it in about ten minutes: open the reviews, sort by **Newest**, and count the replies among the last twenty. That count is the baseline every later month is measured against.

## What happens, end to end

| Step | Who or what | Where |
| --- | --- | --- |
| The profile and its reviews are read from Google | zer0-CMS, every hour and on **Sync now** | Studio → Reputation → Profiles |
| Each new review is read: whether it is good or bad news, what it is about (food, wait, delivery, price), its language, and whether a person should look today | the platform's reputation agent | Studio → Reputation → Reviews |
| A reply is drafted in the restaurant's voice, from the guidance below | the agent, automatically for every new review | the review's panel |
| The reply's exact text is approved and posted to Google | someone at the restaurant with the right to respond. Changing a word after approval needs a new approval. | the review's panel → **Approve this text** → **Post to Google** |
| A review is chosen for the website | the same person: **Show this review in the site's reviews file** | the review's panel |
| The website shows the chosen reviews | `content/reviews.json`, exported from zer0-CMS and committed here | the "What diners say" band on the home and About pages |

A reply that names a problem the kitchen should know about, such as a cold delivery, a missing item or an allergy question, is flagged **needs a person**. It waits at the top of the list for whoever runs the shift.

## Setting it up

1. **The owner adds BASH as a manager.** In the restaurant's Business Profile, signed in as the owner, open **Business Profile settings → People and access → Add** and invite BASH's Google account as a **Manager**. Google's help page "Manage users of a Business Profile" has the current steps. A manager can reply to reviews and edit some details. A manager cannot remove the profile or remove the owner, and the owner can remove the manager at any time. No password changes hands.
2. **BASH connects the profile.** In zer0-CMS: Studio → Reputation → Profiles → **Set up a profile** for this site, **Connect with Google** as BASH's account, and choose the Beit Shawarma location. Connecting as a manager is what lets BASH's Google project stay limited to BASH's own accounts. If the owner connected directly instead, Google would first have to verify the project for outside accounts.
3. **Paste the reply guidance** (below) into **Guidance for every reply**, once the owner has confirmed it.
4. **Give the right to respond** (`reputation.respond_review`) to the person at the restaurant who will approve replies. BASH keeps the right to manage the connection (`reputation.change_profile`).
5. **Start supervised.** Turn on **Auto draft**, so every new review gets a draft, but leave the profile **not armed** for the first two weeks. During that time BASH and the owner read the drafts together and adjust the guidance. Then arm the profile so approved replies can be posted.

## The reply guidance (draft for the owner to confirm)

The platform's agent follows this on every reply. Each line marked *confirm* rests on something only the restaurant can say.

```text
Speak as Beit Shawarma, a family restaurant in Evanston: warm, plain and brief, like the person at the counter. No exclamation marks in a reply to a complaint.
Thank the guest by first name and answer what they actually said, in two to four sentences, under 80 words.
For a problem, apologize once, never argue, and invite them to call 331-333-2441 and ask for the manager.
Never promise a refund, a discount, free food or a comp. Never blame a staff member or a delivery app by name.
Never say a dish is safe for an allergy and never discuss a guest's health. For any allergy question, invite them to call so the manager can go through the ingredients with them.
Never repeat a phone number, address or other personal detail a guest wrote in a review.
Reply in the review's language. A reply in Arabic or Spanish is approved only by someone who reads it.
Sign off as "The Beit Shawarma family". (confirm)
You may say every plate on the menu is halal. (confirm: OWNER-REVIEW.md item 10)
```

If the phone number, the halal statement or the sign-off changes, update this block, the profile's guidance in the studio, and `content/site.json`.

## The reviews on this site

`build.py` reads [`content/reviews.json`](content/reviews.json):

- **Empty (as it ships).** The reviews band keeps the stars and the **Read our reviews** button linking to Google.
- **With reviews.** The band becomes "What diners say". It shows Google's average and count, up to three chosen reviews (newest first, a rating with no words skipped), the attribution "Reviews from Google" linked to the listing, **Read all our reviews**, and **Write a review** when Google gives the profile a review link.

To change what it shows, choose reviews in the studio, then export the file on the platform's machine and rebuild here:

```bash
python manage.py reputation export --profile <profile id> --out content/reviews.json   # in zer0-CMS's content/
python3 build.py --preview https://bamr87.github.io/beit-shawarma --out ../../beit-shawarma   # in this folder, while it is a preview
```

Commit the file and the rebuilt pages together, through a pull request. The file and the band will not do these things, on purpose:

- **Show a review nobody chose**, or one that has left Google. A person's choice in the studio is the gate.
- **Show a full name.** A reviewer appears as first name and last initial.
- **Edit a guest's words.** The text is escaped and, past sixty words, shortened with an ellipsis. It is never rewritten.
- **Add review stars to search results.** Google gives no review stars to a business's reviews of itself on its own site, so the page carries no review markup.

`build.py` stops with a clear message if a review's rating is not a whole number from 1 to 5, or its date is malformed.

## Ready for production when

- [ ] Google has approved BASH's Cloud project for the Business Profile APIs. Until then every call has a quota of zero. Google's access request is BASH's to file, and Google asks that the applicant manage a profile verified and active for 60 days or more, with a website listed on it ([prerequisites](https://developers.google.com/my-business/content/prereqs)).
- [ ] zer0-CMS answers Google's [API policy](https://developers.google.com/my-business/content/policies) on stored content: review content kept no more than 30 calendar days and not aggregated. As built, the platform keeps synced reviews and computes insights, and `content/reviews.json` commits review text to this repository. zer0-CMS ADR 0014 records the open decision; this band may need to refresh within the window instead of being committed.
- [ ] The owner's written authorization for BASH to reply on the restaurant's behalf is on file. Google's API policy requires it, on top of the approval of each reply.
- [ ] The platform runs where it can post: a public address with its own redirect URI on BASH's OAuth client, and posting switched on (`ZER0_GBP_PUBLISH=1`) on that platform only.
- [ ] The owner has added BASH as a manager, and BASH has connected the location.
- [ ] The owner has confirmed the reply guidance above, including the sign-off and the halal line.
- [ ] Someone at the restaurant holds the right to respond and has approved a first reply.
- [ ] The baseline reply count is recorded: replies among the newest twenty reviews, and the date of the newest reply.
- [ ] Two supervised weeks are done, and the profile is armed.
- [ ] The site is on its own domain (README → Launching), and `content/reviews.json` holds the reviews the owner chose.

## What it costs to run

Google's Business Profile APIs need no billing account: BASH's Cloud project runs them with none linked. A model reading or drafting for one review cost about $0.007 in the recorded restaurant demonstration (twelve runs, $0.087 in total), so a restaurant that gets 50 reviews a month spends well under a dollar a month on drafting. Hosting the platform and BASH's time are the engagement's terms, not this page's.

A free alternative exists and the owner should hear about it: since June 2026 Google's [Gemini web app](https://support.google.com/business/answer/17142585?hl=en) drafts review replies for someone who manages a single verified profile from a personal Google account. It documents no approval step, no second approver and no record. If the owner answers every review personally, Gemini with the guidance above may be enough; this workflow earns its place when a manager drafts or approves, when the guidance must hold on every reply, or when the restaurant wants the reviews on its site and the monthly numbers.

## Shown before connecting

zer0-CMS can run the whole workflow against a simulated Business Profile, so the owner can see it before granting anything. The demonstration uses a fictional restaurant with invented reviews (`node verify/demos/reputation/run.mjs --scenario restaurant` in zer0-CMS). It never uses Beit Shawarma's name or real reviews: invented reviews under a real restaurant's name would be fake reviews, whoever wrote them.

## Needed from the restaurant

- The owner's go-ahead, and BASH added as a manager on the Business Profile.
- The confirmations marked in the guidance: sign-off, halal line, and who approves replies.
- Whether reviews arrive in Arabic, and who at the restaurant reads Arabic.
- Whether the profile's hours, phone and website match `content/site.json` (OWNER-REVIEW.md already asks).
