# Galgame Fan-Page Posting

## Discover and rank material first

- Run discovery as information first, then computed material value, then ranking. The output is a short ranked list of what is worth posting, not a pile of news for the user to sort.

- Keep the scope to galgame and galgame related merch, including dakimakura covers. Leave non-galgame material out even when it is popular.

- Track known distributors and mainland China galgame merch agents in the vendor directory alongside makers and brands, so merch, pop-up and collaboration announcements are not missed.

- Treat aggregators and repost feeds as discovery leads only. Never cite an aggregator as the source of a post.

- Score the whole candidate table in a single pass instead of calling a model per item or per vendor. Let tools and algorithms compute weighting and sorting, then use a model only for one final review of the whole ranking.

- Include a real heat or volume signal in the scoring, and prefer a maintained open source tool for it over hand rolling one. Keep the method commercially implementable and token lean.

- Verify the original official source and download images only for ranked items, including off-chart items the user promotes by hand. Do not spend verification or image work on everything discovered.

- Keep off-chart candidates reachable from a collapsible section below the ranked list so the user can promote anything missed, with candidate management in that same view.

- Precompress downloaded images losslessly for panel display, load thumbnails in lists, and show the full image only on tap. Keep the original large image for publishing.

- Skip image safety marking on radar candidates. The user may post without an image, and safety choice belongs to drafting for a destination platform.

- Collect a link the user drops into the inbox as material and confirm receipt. Do not write or publish from it unless told, and stop entirely when the user says they will screen candidates themselves.

- Delete the local files together with the panel record when material is deleted. Confirm the exact scope before a bulk clear.

- Run a crawl or build immediately when the user says to run it, and notify them when it finishes. Do not make the user watch progress.

## Start from the point

- Read the posting project rules before drafting, such as its `CLAUDE.md` process and pitfalls section and its 文案撰寫規範 file, and follow them unless the user gives a newer direction for this post. When the user corrects a repeatable pitfall, fix this instance and record the rule in those project norms in the same turn so it is not repeated.

- State to yourself the few things this post must convey before you write it. When the direction is unclear, tell the user those few points and confirm them instead of drafting around the whole source.

- Cut accurate branches that do not serve those points, such as minor guideline clauses or rules for future works. Completeness against the source is not the goal.

- List covered works simply in one place, including well-known past works when they are part of the point. Do not explain each work or each clause in turn.

- Keep missing field checks to fields that block use of the draft, as your own writing time check. Never show a 待補 or missing field in the panel, because the user reviews the draft before publishing.

- Prefer a simple source label the user accepts over hunting down a handle or a secondary link that adds nothing to the post.

- Birthday posts are weekly: one post at the start of the week containing the birthdays, listing that week's characters, instead of one post per day. Release anniversaries in the same week can merge into the same post. When the week holds only one or two, post on the day itself, and judge case by case whether an individual character splits out to their own day. A popular character or an official same-day congratulatory image can be an exception only when the user decides. Keep the copy minimal: list lines like 「《作品》：角色的生日」 and 「《作品》發售N週年紀念日」 only, no long character introductions, with official sources credited. When the official account posted no congratulatory image for a character, say in the copy that that card is club made and not an official congratulatory image. For a single-character birthday post (2026-12-25 correction), use exactly: first line 「【情報】角色生日」, second line 「今天M/D是來自《中文作品名》的角色生日」 (Chinese work title), and hashtags must include the Chinese work tag, the Japanese official tag, #galgame and #視覺小說 — #視覺小說 is a standing tag and a Chinese tag is mandatory, never Japanese tags alone.

- When an anniversary merges with a new version or new game announcement, lead with today, the number of years, and why the work still comes back to mind, then make the new game the focus. Cut peripheral bullets such as talk events and merchandise sales even when the source lists them, use the new game images instead of the older anniversary art, and check whether more new images exist beyond the first set found.

## Write the draft

- Write news posts as a naturally unfolding article in Traditional Chinese, with the main point first and the context after it. The minimal birthday lines and user supplied bullets below are the exceptions, and they keep their own format.

- Translate the meaning of foreign language material, not sentence by sentence. Keep a quoted original phrase only when its exact wording is itself the point.

- Avoid plain-speak framing and special emphasis, such as announcing that you are putting it plainly or repeating the conclusion in louder words. Let the article carry the point.

- Give at least two versions for the user to choose from, and name how they differ in a line outside the draft text. Do not invent separate Instagram or Threads versions on your own, because the chosen Facebook version is the one sent to all three platforms unless the user asks otherwise.

- For a game post, take the introduction from the Steam store page first, including story, supported languages, release date and discount, and use the official site only to supplement what Steam lacks. Include the Taiwan price, discount price and deadline when Steam gives them.

- Put item type information in bullet points, not embedded in prose sentences: staff such as script, art, music and voice cast, plus platform, supported languages, voice, price, discount and deadline. Keep the story summary as prose, and keep 「網址放留言」 as its own line after the bullets. Bullet lines start with 「・」, never 「- 」 (2026-12-24: the user stopped a publish to change dash bullets to dots; already-published posts stay as they are unless the user says to change them).

- When a new copy norm is set, scan unpublished upcoming drafts for the same fault and offer to reformat them, leaving published, expired and still under review drafts alone. Reformatting old drafts only rearranges what is there, with no new information added, and flag any separate blocker such as a missing safe image.

- For an IP or mobile adaptation topic, do not make launch bonuses the focus. Use three parts separated by blank lines: background introduction, story introduction, and phenomenon analysis. Research actual precedents for the analysis, how they ended, and what is different this time, including a contrasting case that worked, instead of writing from impressions. Name the angle directly in the title, trim the analysis to precedent outcomes plus the contrast, and end on a fact or a judgment about the key success factor, never a promotional or call to action ending.

- Run the project check before writing a draft into the project, for example `node tools/write_post.mjs check <draft.json>` from the project root, and fix what it reports instead of presenting an unchecked draft as ready.

- Never invent a missing date, price, handle, link or other fact to fill a gap. Leave it out of the copy.

- Reuse the user's final wording for a paragraph exactly in every version once they settle it, and change only the parts they have not settled. When the user supplies bullet point copy and says to keep it, keep the original bullets as the skeleton instead of rewriting them into prose, and add only the intro, closing or link line they asked for.

- Read the newest user edited version in the workbench before translating, updating or grammar checking a post. Never work from an older draft in chat when the panel copy has moved on, and update every version when a supplied number or fact changes.

- Write the club name as 「台湾ギャルゲー同好会」 in Japanese copy. Prefer natural Japanese over English words where one exists, keep terms the user's own draft keeps such as PDF and hashtags, and when asked only to check grammar, correct grammar without restructuring their copy.

- Check X length with weighted counting before presenting a Japanese or mixed script X version, since CJK characters count double on a free account. Offer a shortened version that keeps the meaning and hashtags when it exceeds the limit, and do not replace the workbench version until the user chooses. For anything X-specific, use the `x-posting` skill (`~/workspace/custom-skills/x-posting/SKILL.md`) whenever the user says 發推特／推特版／X版: Japanese main post emphasizing 台湾ギャルゲー同好会 (never 台湾の仲間), a second thread post with the condensed untranslated Chinese reasons, each post within the 280 weighted limit, manual copy-posting.

## Release and bonus information posts

For a work release / preorder announcement with bonus (特典) information, such as the WA2 Visual Enhanced post on 2026-12-24:

- Collect the official announcement (fetch X posts with `tools/x_fetch.py`) plus the official site bonus page the user gives, into the inbox first.
- Verify every edition and price from the official site: normal, download, deluxe, and official-store limited editions, with what each includes (signed shikishi, visual book, discs, CDs, replica art) and preorder start time.
- Write two versions: a full organized version listing editions and bonuses in bullets, and a short version. Note Traditional Chinese support when the Steam version has it.
- Make a bonus summary card image of the editions, and a second store-bonus card when store bonuses exist: every publicly revealed store bonus image labeled with the store name and bonus item, and stores not yet revealed listed at the bottom as 尚未公開. Check the official site's store-bonus section itself store by store (for example the `#shoppriv` area), not only the summary area: on 2026-12-24 WA2 Visual Enhanced had 23 stores and only GEO/BEEP were caught at first. If a tool fetch looks incomplete, open the page in the browser as the user directed.
- Every club-made card image carries the club logo (`~/workspace/kanban-stickers/club-logo.jpg`) placed where it does not cover content (2026-12-24). This applies to all club-made cards, not only bonus cards: collages, selections, summaries.
- When store-bonus art is too exposed for Meta platforms, blur only the exposed parts, never the whole cell (2026-12-24 不要全霧): keep face, clothes, composition and the store label readable, look at the result and shrink the blur if it covers the face. The blurred card can go to FB/IG/Threads and X; the unblurred risky original stays X-only.
- Show the copy and cards to the user before writing into the workbench; write in only when they say 收, publish only when they say 發.

## Choose images by platform

- Judge an image by the destination platform rules, not by how the publisher classifies it. Official merchandise art that a publisher does not call adult content can still be removed by a stricter platform.

- Use only non-exposed, clearly safe images for Facebook, Instagram and Threads drafts. Keep riskier images for X only, and say so plainly when you split the versions.

- Offer a safe official key visual or character art version in the requested size and layout when an image cannot be used on a Meta platform, so the post still has usable art.

- Check that day for a new official congratulatory or anniversary post before choosing birthday art, and use this order: that latest official image first, then character CG, not standing art. Anniversary entries use official art. Keep any official HAPPY BIRTHDAY lettering in the image. Make one native 4:5 card per character rather than one tall collage that previews crop, keep each picture whole and uncropped with frame or background filling gaps, and label every card the same way: date, work and character name in a unified label at the bottom, company logo at top left and game logo at top right. With three cards, order them knowing the first becomes the large preview image on Facebook while the other two show smaller, and put the strongest card first.

- Treat a shared link as published content on Facebook. Resharing someone else's link, putting the link in comments, linking to the user's own site, or an age gate at the destination does not remove the risk, because the link preview can be scanned and a report can bring manual review of the destination. For product roundups, give Facebook text plus safe images and only a link whose preview is safe, and keep full or riskier galleries on X or on the user's own site without a direct Facebook link. Delete other people's violating comment links promptly and never like or pin them.

- When asked to crop screenshots for Facebook, keep the requested number of separate images, crop to 4:5, remove phone status and navigation bars, and look at each result before delivering. When the user says not to update the workbench, deliver the cropped files only and leave the panel untouched.

- Do not argue the classification with the user. Explain the platform consequence once, deliver the safe version, and move on.

- Review every generated or edited image set yourself before presenting it, and iterate at least three rounds. Label each item in the set, then check each one strictly and in detail, not only the obvious subject: hairstyle and fringe, mouth shape, label wording and position, and consistency of color depth, trim and layout across the set. A set that still looks off after a round gets fixed and rechecked, and delivered mascot or sticker art that is off gets a redraw request from you instead of waiting for the user to spot it.

## Run the workbench and publish with approval

- Treat the posting panel as a live full workbench, not a static snapshot and not drafts only. It carries discovery, candidate screening, material paste in, filtering, editing and a publish area.

- Panel behaviour detail, covering sync, single item editing, layout, swipe delete, loading states and delivery verification, lives in `workbench.md` beside this file. Open it with `muse.read` before panel work.

- Publish through the native Facebook, Instagram and Threads connectors only after the user's explicit approval for that post. Never auto-publish, never touch social account credentials, and treat X as manual copy posting. The same hold applies to any external message, including Discord: never send until the user explicitly says to send, especially while they are still revising the wording with you. An earlier instruction to post it there does not survive a round of edits, so show the revised draft and wait for the explicit go. When a short correction could point at more than one thing, confirm what it refers to instead of guessing through several versions.

- Lay out the publish area as one row with three small icon buttons for single platform Facebook, Instagram and Threads plus one long 發布多平台 button. Send multi-platform posts to all three in parallel so the approval cards arrive together, not one by one in a single sequential task.

- Before any multi-platform publish, check the chosen version against each platform limit yourself, especially the Threads 500 character limit, instead of assuring the user the Facebook version will go through and letting the publish be rejected. A version platform label does not block sending that version to another platform.

- For selection/roundup posts （精選類）, prefer one collage image on Facebook and Threads so all picks read at a glance, and keep the separate images as an Instagram carousel (2026-12-24 Christmas six: FB/Threads collage, IG six singles). Check which images are actually selected in the draft before publishing, since the default selection may be the singles and not the collage.

- When several drafts are ready, publish in timeliness order and say why: same-day broadcasts, events and deadlines first (their value expires), then preorder/release information that stays fresh for hours. Recommend the order, let the user decide, and still publish each only on their explicit 發.

- When the chosen version exceeds the Threads limit, pre-split it at paragraph boundaries into a thread with no rewriting, and distribute the images evenly across the parts, such as 2 plus 2 for four images. Do not offer a shorter substitute version as the first fix when the user wants the same copy. Keep hashtags away from the very start of a continuation post, where Threads can turn the first one into a topic tag and drop its hash sign, and verify each part by reading it back after publishing.

- When the user changes direction while a draft write or sync is already running, relay the change to that work at once and verify the final panel copy contains the new direction and no longer contains what they removed, instead of reporting the earlier version as done.

- Attach every image in order when a post has several, using the internal original large images. Never publish a preview thumbnail or panel derived file, check each image size before sending, and report failure instead of silently publishing only one image.

- Read the connector doc and run its harmless list or read to surface a consent card before telling the user where to grant access. Post the returned consent link and rerun after approval, and never send an already connected user to hunt through account settings or repeat a login you have not verified.

## Collect from the community and reply in Discord

- When the user chooses the club's own version of a topic over a media list, collect recommendations from members and build the post from reasonable picks, including works the user names. If the user wants member supplied CG images first, solicit safe and non-spoiler images only in the channel the user allows, prepare drafts, and hold off writing into the workbench until the images arrive.

- Keep monitoring and replying separate. Monitor and organize member replies in the wider server, judge whether a message is addressed to the mascot or relates to the collection topic, and reply only inside the reply scope the user set. Pick replies instead of answering everything, and do not force a reply when there is nothing natural to say.

- Apply a reply scope change in the bot settings themselves, not by verbal promise. Read the settings back to verify every channel matches, clear or cancel queued and in-progress replies outside the new scope, and add no exception of your own, such as still answering the owner or a mention there. When the user narrows the scope repeatedly, the latest setting wins everywhere at once.

- Write mascot replies playful and teasing with a little-devil edge, like a cute energetic kouhai who can rib members and occasionally make a slightly risqué joke, friendly and never a personal attack. Call members 前輩 often but not in every sentence, and use a little current slang and light gyaru rhythm without going full gyaru, which reads as jarring for a kouhai character.

- Never write announcement style collection notices, and never append a canned tail to member replies, such as redirecting them to another channel plus demanding a title and reason. A natural tease or thanks is enough, and when the user says a tail should go, edit the already sent message to remove it.

- Check your own recent replies before writing the next one. Do not repeat catchphrases or wording such as 「啊不對」 or 「先記著」, use 「嘿嘿」 only when it fits instead of by default, avoid phrases nobody actually says such as 「收下了」, and do not keep emphasizing the same theme across replies. Context contamination across replies is the usual cause, so vary the opening, joke and closing each time.

- Keep a separate monitor on the mascot's own Discord speech for lines that do not sound human. When it finds one, edit that sent message directly, add the new pattern with an example to the de-AI checklist, and feed the checklist back into the reply worker prompt as a self check before sending, so the fix changes future replies instead of only repairing the one line. Handle the newest offending message first when the user points one out.

- Wrap plot spoilers in Discord spoiler marks, `||like this||`, and never repeat the content of someone else's spoiler marked message in plain text.

- Stop Discord command or settings cleanup work when Discord returns a 429 rate limit, report what remains, and resume only when the limit has passed and the user signals. Do not retry through another route to finish faster.

## Available connectors

- [Facebook](/opt/hatch/connectors/facebook_cli/CONNECTOR.md) for Page listing, professional consent and approved Page publishing.

- [Instagram](/opt/hatch/connectors/instagram/CONNECTOR.md) for approved feed publishing with ordered media.

- [Threads](/opt/hatch/connectors/threads/CONNECTOR.md) for approved publishing with ordered media.

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Split one source into a short news post and a separate explainer only when both points matter, instead of forcing every detail into one post.

- Fetch a single X post with the project no-login fetch tool before asking for cookies or a login, and accept that sensitive posts may yield images only. Prefer agent search plus VxTwitter/FxTwitter (`tools/x_fetch.py`, including its account mode for recent posts) for X material, and do not open the live browser when a tool or API route works. That preference is for speed, not a ban: when the tool route is rate limited or dragging, do not sleep and wait it out or hammer a 429. Tell the user early and switch to the alternative, such as the live browser, asking for the post link, or finishing with art already in hand.

## Reference

- `~/workspace/custom-skills/galgame_fanpage_posting/workbench.md` holds the posting panel detail: automatic sync and write-back, intervening and editing from any point, tab and scroll preservation, swipe to delete with undo, human-centred and responsive design, pipeline removal checks, and the delivery verification list. Open it with `muse.read` when building, fixing or verifying the panel.
