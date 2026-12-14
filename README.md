# Grade Report Printer (Chrome extension for Moodle™ grade reports)

Prints every student's grade report for a Moodle course in one go, each student starting on a new page, ready to save as a PDF or send to a printer. Optionally adds blank pages so every student starts on a front side when printed double-sided.

## Install (load unpacked)

1. In Chrome, go to `chrome://extensions` and turn on **Developer mode** (top right).
2. Click **Load unpacked** and pick the `moodle-grade-report-extension` folder (the one containing `manifest.json`).
3. Pin the extension from the puzzle-piece menu so its icon is in the toolbar.

After editing any file, click the reload arrow on the extension's card in `chrome://extensions`.

## Use

1. Open any page inside a course (course home, an activity, Participants, Grades…).
2. Click the extension icon. Leave **Add blank pages for double-sided printing** checked if the PDF will be printed double-sided (the choice is remembered).
3. Click **Print reports**. The tab loads the all-students grade report (a minute or two on a large course), lays it out, and opens the print dialog.
4. In the print dialog keep **Paper size: Letter**, **Margins: Default** and **Scale: Default**, then choose **Save as PDF** or a printer. The popup and the blue banner on the page say how many pages to expect; the print preview should show the same number.
5. Reload the page to get back to normal Moodle.

## How it works

| File | Role |
| --- | --- |
| `manifest.json` | Manifest V3 config. Permissions: `scripting`, `storage`, host `*.mrooms3.net`. |
| `popup.html/.js/.css` | Double-sided option, Print button, status line. |
| `background.js` | Finds the course id (from the URL or Moodle's `course-<id>` body class), loads the all-users report (`&userid=0`), injects the layout, opens the print dialog. |
| `prepare.js` | Pairs each `.user-heading` with its `.user-report-container#user-report-XXXX`, moves them into one container, hides the rest of Moodle, then counts each student's pages and inserts a blank page after odd counts. |
| `print.css` | Letter page, 0.5in margins, 9pt text, no gray fills, one student per page, repeated table headers. |

### How the blank pages are placed

`print.css` lays the reports out on screen at exactly the printed width (7.5in) with the same fonts and spacing as the printout, and turns off Bootstrap's print rule that widens the page to 992px and shrinks it. `prepare.js` then walks each student's table rows the way Chrome paginates (rows never split, header row repeats on each new page) to count pages. In testing, the estimated page counts matched Chrome's actual output exactly.

If you change the paper size, margins or scale in the print dialog, the counts no longer line up. To change them, edit `@page` in `print.css` and `PAGE_CONTENT_HEIGHT_IN` in `prepare.js` together.

Moodle indents grade categories with spacer cells spanning many rows, so the CSS must never put `break-inside: avoid` on table rows, or whole categories jump to the next page.

## Publishing

Store listing text, images, permission justifications and the privacy policy are in `store-listing/`. To build the upload zip (manifest at the top level, no store files):

```sh
zip -r grade-report-printer-1.0.0.zip manifest.json background.js prepare.js print.css popup.html popup.js popup.css icons
```
