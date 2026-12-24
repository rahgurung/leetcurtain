# LeetCurtain

A Chrome extension that hides your previously submitted code on LeetCode, so you can practice recalling a solution from a blank editor instead of rereading the one you already wrote.

![LeetCurtain on a LeetCode problem](store/screenshot-1280x800.png)

## What it does

On any `leetcode.com/problems/*` page, the code editor is covered by a curtain with two choices:

- **Reset & start fresh**: replaces the editor's contents with LeetCode's starter code for the current language. Your old code is never shown. Cmd/Ctrl+Z restores it.
- **Show my previous code**: lifts the curtain for that problem in this tab.

The curtain comes back for each new problem you open, and after a page reload.

## How it works

- `content.js` (isolated world) draws the curtain over the largest Monaco editor and hides its text with CSS from the moment the page starts loading, so your old code never flashes.
- `main.js` (page world) handles **Reset**: it asks LeetCode's own GraphQL API for the problem's starter code and writes it into the page's Monaco editor.
- If that fails, LeetCurtain clicks LeetCode's own ↺ reset button instead. The curtain only lifts once the code has actually changed, so a failed reset never reveals your old code.

There is no background script, no popup, no storage, and no extension permissions beyond running on LeetCode problem pages.

## Install (development)

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and pick this folder.

## Package for the Chrome Web Store

```sh
./package.sh   # writes dist/leetcurtain-<version>.zip
```

Store listing copy, screenshots and privacy answers live in [`store/`](store/).

## Privacy

LeetCurtain collects nothing. See [PRIVACY.md](PRIVACY.md).

LeetCurtain is not affiliated with or endorsed by LeetCode.
