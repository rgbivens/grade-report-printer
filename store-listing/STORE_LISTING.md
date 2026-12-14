# Chrome Web Store submission: Grade Report Printer 1.0.0

Copy each section into the matching field in the Chrome Web Store Developer Dashboard.

Upload this file: **`grade-report-printer-1.0.0.zip`**. It has `manifest.json` at the top level, as the store requires.

---

## Package tab

Upload `grade-report-printer-1.0.0.zip`.

## Store listing tab

**Name** (comes from the manifest)
Grade Report Printer

**Summary** (from the manifest, 132 characters max)
Print every student's grade report in a Moodle™ course at once, one student per page, ready for double-sided printing.

**Description**

> Print every student's grade report for a course in one go, instead of opening and printing each student one at a time.
>
> Grade Report Printer works with Moodle™ sites hosted at mrooms3.net. Open any page in a course, click the extension, then click Print reports. It loads the course's grade report for all students and builds a clean printout:
>
> • Each student starts on a new page
> • Optional blank pages for double-sided printing, so every student starts on a front page and no two students share a sheet
> • Moodle's menus, sidebars, search box and footer are removed
> • Compact layout with no gray shading, to save toner
> • Column headers repeat on every page of longer reports
> • Tells you how many pages to expect before you print
>
> The printout opens in Chrome's print dialog, so you can send it to a printer or choose Save as PDF.
>
> Privacy: everything happens inside your browser tab. The extension does not collect, store or send any student data, and it has no analytics or tracking.
>
> Tip: in the print dialog keep Paper size: Letter, Margins: Default and Scale: Default so the double-sided blank pages line up.
>
> Moodle™ is a registered trademark of Moodle Pty Ltd. This extension is an independent tool and is not affiliated with or endorsed by Moodle Pty Ltd.

**Category**: Education (Tools also fits)

**Language**: English (United States)

**Graphic assets** (all in this folder)

| Field | File | Size |
| --- | --- | --- |
| Store icon | `store-icon-128x128.png` | 128 x 128 (96 px artwork with 16 px transparent padding) |
| Screenshot 0 (title card, upload first) | `screenshot-0-title-1280x800.png` | 1280 x 800 |
| Screenshot 1 | `screenshot-1-popup-1280x800.png` | 1280 x 800 |
| Screenshot 2 | `screenshot-2-pages-1280x800.png` | 1280 x 800 |
| Small promo tile | `promo-small-440x280.png` | 440 x 280 |
| Marquee promo tile (optional) | `promo-marquee-1400x560.png` | 1400 x 560 |

The screenshots use a made-up sample course and made-up student names. **Never upload a screenshot that shows real students' names or grades.** If you want screenshots from the real site, take them in a test course or a sandbox with fake students.

**Official URL / Homepage URL**: optional. You can use your GitHub repository page if it's public.

**Support URL**: optional. You can use an email link or your repository's Issues page.

## Privacy practices tab

**Single purpose description**

> Grade Report Printer has one purpose: to print the grade reports of all students in a Moodle course in one print job, with each student starting on a new page. Optionally, it adds blank pages for double-sided printing.

**Permission justifications**

| Permission | Justification to paste |
| --- | --- |
| `scripting` | Injects the extension's own stylesheet and layout script into the Moodle grade report page. They gather each student's report, start each one on a new printed page, hide the site menus, count pages for the double-sided option, and open the print dialog. The script also reads the course ID from the current course page. |
| `storage` | Remembers one setting between uses: whether "Add blank pages for double-sided printing" is checked. No personal data is stored. |
| Host permission `https://*.mrooms3.net/*` | Moodle sites at mrooms3.net are the only sites the extension supports. Access lets it read the course ID on the current page, open that course's grade report and lay the report out for printing. It doesn't run on any other site. |

**Are you using remote code?** No, I am not using remote code. (All JavaScript ships in the package; nothing is loaded from a server or evaluated at runtime.)

**Data usage**

I recommend checking **none** of the data-type boxes. The extension reads names and grades from the page only to rearrange them in the same tab for printing. That data never leaves the browser, and the extension doesn't keep it. Chrome Web Store's disclosure covers data that is collected or transmitted, not data shown and rearranged in the page.

_If a reviewer disagrees_, check **Personally identifiable information** and **Website content**, and keep all three certifications below checked. That's accurate too, because the data is used only for the extension's single purpose.

Check all three certifications:
- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL**: the public web address where you host `privacy-policy.html` (see below).

## Distribution tab

- **Visibility**:
  - **Public**: anyone can find and install it.
  - **Unlisted**: only people with the link can install it. This works well if you want to share it with colleagues without listing it.
  - **Private**: limited to your Google Workspace domain or to testers you list.
- **Regions**: all regions, or just the United States.
- **Pricing**: free.

---

## Hosting the privacy policy

The store needs a public URL. Two easy options:

1. **GitHub Pages**: the repository already has `docs/privacy-policy.html`. Make the repository public, then turn on Pages under Settings > Pages, using branch `main` and folder `/docs`. The URL will be `https://<username>.github.io/<repo>/privacy-policy.html`.
2. **Google Docs**: paste the text of `privacy-policy.md` into a Google Doc, then use File > Share > Publish to web and use that link.

## Before you submit

- [ ] Publish the privacy policy (contact email is filled in).
- [ ] Register the Chrome Web Store developer account (one-time US$5 fee) and verify your contact email.
- [ ] Do a final test: load the zip's contents unpacked, run it on a real course, and check that the page count in the print preview matches the popup.
- [ ] For later updates, raise `"version"` in `manifest.json` (for example 1.0.1), rebuild the zip, and upload it under Package.
