<p align="center">
  <img src="icons/icon128.png" width="96" height="96" alt="LeetCurtain icon">
</p>

<h1 align="center">LeetCurtain</h1>

<p align="center">
  <b>Hide your old LeetCode code. Recall the solution from memory.</b><br>
  <a href="https://chromewebstore.google.com/detail/leetcurtain/oceahneggcaoafdnekakacmoamhfikif">Install from the Chrome Web Store</a>
</p>

<p align="center">
  <img src="store/screenshot-1280x800.png" alt="LeetCurtain covering the code editor on a LeetCode problem" width="800">
</p>

---

When you revisit a LeetCode problem, the editor is already filled with your last accepted solution, so practice turns into rereading. LeetCurtain covers the code editor as soon as the page loads, so you can find out what you actually remember.

## Why not just use LeetCode's reset button?

LeetCode lets you reset the editor to its starter code, but only after the problem has opened with your old solution already showing. By the time you reach for ↺, you've seen it out of the corner of your eye: how long it is, whether it's a short loop or two screens of DP, maybe a variable name or the key line. That's enough of a hint to spoil a real recall attempt.

LeetCurtain hides the code from the moment the page starts loading. When you reset, it swaps in the starter code behind the curtain, so your old solution is never on screen, even for a split second.

## Features

- **Reset & start fresh:** loads LeetCode's starter code for your current language. Your old code never appears on screen, and <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>Z</kbd> brings it back.
- **Show my previous code:** lifts the curtain when you want to compare.
- **No flash of old code:** the code is hidden with CSS from the moment the page starts loading, before the curtain is drawn.
- **Per problem:** the curtain comes back for each new problem and after a reload.
- **Private:** no account, no tracking, no servers, no storage. It runs only on LeetCode problem pages.

It works well alongside spaced repetition: revisit problems on a schedule and solve them cold.

## Install

**From the Chrome Web Store:** [LeetCurtain](https://chromewebstore.google.com/detail/leetcurtain/oceahneggcaoafdnekakacmoamhfikif)

**From source:**

1. Clone this repo.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the cloned folder.

> Chrome may show an "Enhanced Safe Browsing" notice at install. Chrome shows this for extensions from newer developer accounts, and it clears on its own after a few months.

## How it works

| File | World | Role |
| --- | --- | --- |
| `content.js` | isolated | Draws the curtain over the largest Monaco editor on the page and keeps it aligned. Handles the two buttons. |
| `content.css` | isolated | Hides the editor's text while the curtain is up, and styles the curtain. |
| `main.js` | page (`MAIN`) | Handles **Reset**: asks LeetCode's GraphQL API for the problem's `codeSnippets` and writes the matching one into the page's Monaco editor as a single undoable edit. |

If the direct reset fails, `content.js` falls back to clicking LeetCode's own ↺ button in the editor toolbar. The curtain only lifts once the code has actually changed, so a failed reset never reveals your old solution.

The two scripts talk via `window.postMessage`. `main.js` only accepts messages from its own window, so other frames can't trigger a reset.

### Permissions

None beyond running on these pages:

```
https://leetcode.com/problems/*
https://leetcode.cn/problems/*
```

The extension has no background worker, no popup and no `storage` permission. It makes one network request per reset, to the LeetCode site you're already on.

## Development

```sh
./package.sh   # builds dist/leetcurtain-<version>.zip for the Chrome Web Store
```

- Bump `version` in `manifest.json` before packaging a release.
- After editing, click reload on LeetCurtain in `chrome://extensions` and refresh the LeetCode tab.
- Failures are logged to the page console with the prefix `[LeetCurtain]`.
- Store listing copy and graphics live in [`store/`](store/).

leetcode.cn is matched but has had little testing. Bug reports from there are especially welcome.

## Contributing

Issues and pull requests are welcome. LeetCode changes its UI from time to time. If the curtain is misplaced or Reset stops working, please [open an issue](https://github.com/rahgurung/leetcurtain/issues) with the problem URL and any `[LeetCurtain]` console messages.

## Privacy

LeetCurtain collects nothing. See [PRIVACY.md](PRIVACY.md).

## License

[MIT](LICENSE)

---

<sub>LeetCurtain is an independent project and is not affiliated with or endorsed by LeetCode.</sub>
