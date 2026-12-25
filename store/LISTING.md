# Chrome Web Store listing: LeetCurtain

Live: https://chromewebstore.google.com/detail/leetcurtain/oceahneggcaoafdnekakacmoamhfikif

**Homepage URL:** https://github.com/rahgurung/leetcurtain
**Support URL:** https://github.com/rahgurung/leetcurtain/issues

Copy-paste text for the Developer Dashboard.

## Store listing

**Name:** LeetCurtain

**Summary** (max 132 chars, from manifest):
Hides your previously submitted code on LeetCode problems so you can practice recalling the solution from scratch.

**Category:** Education (alternative: Productivity)

**Language:** English

**Description:**

Solved it before? Prove you can still solve it.

When you revisit a LeetCode problem, the editor is already full of your old accepted solution, so "practice" turns into rereading. LeetCode's own reset button doesn't help: by the time you click it, you've already glimpsed your old solution, its length, its shape, maybe the key line. That's enough to spoil a recall attempt.

LeetCurtain covers the code editor the moment the page loads and gives you two choices:

• Reset & start fresh: loads LeetCode's starter code for your language, so you write the solution again from memory. Your old code never appears on screen (Cmd/Ctrl+Z brings it back).
• Show my previous code: lifts the curtain when you want to compare.

Built for spaced-repetition and interview prep: revisit problems, recall them cold, and find out what you really remember.

Private by design: no account, no tracking, no servers. LeetCurtain only runs on LeetCode problem pages.

LeetCurtain is not affiliated with or endorsed by LeetCode.

**Graphics:**
- Icon: `icons/icon128.png` (inside the zip)
- Screenshot (1280×800): `store/screenshot-1280x800.png`
- Small promo tile (440×280): `store/promo-440x280.png`
- Marquee promo tile (1400×560, optional): `store/marquee-1400x560.png`
- Promo video: optional, skipped

## Privacy tab

**Single purpose:**
Hide the user's previously written code on LeetCode problem pages so they can practice writing the solution from memory.

**Permission justification:**
- Host access (content scripts on `https://leetcode.com/problems/*` and `https://leetcode.cn/problems/*`): needed to cover the code editor on LeetCode problem pages and, on request, replace its contents with LeetCode's starter code. The extension runs on no other site.
- No other permissions are requested.

**Remote code:** No, I am not using remote code. All JavaScript ships in the package. (The extension fetches problem starter code text from LeetCode's API; that is data, never executed.)

**Data usage:** Check none of the data types. LeetCurtain does not collect or transmit user data.
Certify all three disclosures (no selling, no unrelated use, no creditworthiness use).

**Privacy policy URL:** https://github.com/rahgurung/leetcurtain/blob/main/PRIVACY.md

## Distribution

Visibility: Public (or Unlisted for a soft launch). Regions: all.

## Publish checklist

1. Smoke test: reload the unpacked extension, open a LeetCode problem, click **Reset & start fresh** on one you don't mind resetting, and check the toolbar icon is in color.
2. Push the repo to GitHub (public) so `PRIVACY.md` has a URL.
3. Register at https://chrome.google.com/webstore/devconsole (one-time $5 fee).
4. Run `./package.sh` and upload `dist/leetcurtain-<version>.zip` as a new item.
5. Store listing tab: paste the text above, upload the screenshot and promo tile.
6. Privacy tab: single purpose, permission justification, remote code = No, data usage = none, privacy policy URL.
7. Submit for review. For later updates, bump `version` in `manifest.json` before packaging.
