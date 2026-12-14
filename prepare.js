// Injected into the Moodle "all users" grade report page.
//
// Collects each student's name heading (.user-heading) and report (.user-report-container,
// id="user-report-XXXXX") into one clean container, one student per printed page, and hides
// the rest of the Moodle page.
//
// For double-sided printing it then works out how many pages each student will print on, and
// adds a blank page after any student with an odd page count. That works because print.css
// lays the container out on screen at exactly the printed page width, so row heights on
// screen are the row heights on paper.
//
// Options come from background.js in self.mgrOptions: { duplex: boolean }.
// Returns { count, pages, blanks, title }.

(async () => {
  const ROOT_ID = 'mgr-report';

  // Must match @page in print.css: Letter (8.5 x 11in) with 0.5in top/sides, 0.6in bottom.
  const PAGE_CONTENT_HEIGHT_IN = 11 - 0.5 - 0.6;
  const SAFETY_PX = 2; // rounding slack: treat a row this close to the bottom as not fitting

  const options = self.mgrOptions || { duplex: true };

  function courseName() {
    const h1 = document.querySelector('.page-header-headings h1, #page-header h1, header h1');
    const text = (h1?.textContent || document.title || 'Course').trim();
    return text.replace(/\s+/g, ' ');
  }

  function buildTitle(course) {
    const date = new Date().toISOString().slice(0, 10);
    const safe = course.replace(/[\\/:*?"<>|]+/g, '-').slice(0, 80).trim();
    return `Grade Reports - ${safe} - ${date}`;
  }

  // Walk backwards from a report to the nearest .user-heading before it.
  function findHeading(report) {
    let el = report.previousElementSibling;
    while (el) {
      if (el.matches('.user-heading')) return el;
      const inner = el.querySelector('.user-heading');
      if (inner) return inner;
      if (el.matches('.user-report-container')) return null; // ran into the previous student
      el = el.previousElementSibling;
    }
    return null;
  }

  // Simulates Chrome's pagination of one student: breaks fall between table rows, rows are
  // never split, and the table header row repeats at the top of every continuation page.
  function countPages(student, pageHeight) {
    const table = student.querySelector('table');
    const studentTop = student.getBoundingClientRect().top;
    if (!table) return Math.max(1, Math.ceil((student.offsetHeight - SAFETY_PX) / pageHeight));

    const thead = table.tHead;
    const theadHeight = thead ? thead.getBoundingClientRect().height : 0;
    const rows = Array.from(table.tBodies).flatMap((tb) => Array.from(tb.rows));

    // Everything above the first body row (name heading, gaps, column headers) goes on page 1.
    const firstRowTop = rows.length ? rows[0].getBoundingClientRect().top : table.getBoundingClientRect().bottom;
    let used = firstRowTop - studentTop;
    let pages = 1;

    for (const row of rows) {
      const h = row.getBoundingClientRect().height;
      if (used + h > pageHeight - SAFETY_PX && used > theadHeight) {
        pages++;
        used = theadHeight;
      }
      used += h;
    }
    return pages;
  }

  const course = courseName();
  const title = buildTitle(course);

  // Build the container once; a second click reuses it.
  let root = document.getElementById(ROOT_ID);
  if (!root) {
    const reports = Array.from(document.querySelectorAll('.user-report-container[id^="user-report-"]'));
    if (reports.length === 0) return { count: 0, pages: 0, blanks: 0, title };

    root = document.createElement('div');
    root.id = ROOT_ID;

    const banner = document.createElement('div');
    banner.className = 'mgr-banner';
    root.appendChild(banner);

    for (const report of reports) {
      const student = document.createElement('section');
      student.className = 'mgr-student';
      student.dataset.userid = report.id.replace('user-report-', '');

      const heading = findHeading(report);
      if (heading) student.appendChild(heading);
      student.appendChild(report);
      root.appendChild(student);
    }

    document.body.appendChild(root);
    document.documentElement.classList.add('mgr-active');
  }

  // Let the new layout and web fonts settle before measuring.
  await document.fonts.ready;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  // Page height in CSS pixels, measured rather than assumed.
  const probe = document.createElement('div');
  probe.style.cssText = `position:absolute;visibility:hidden;height:${PAGE_CONTENT_HEIGHT_IN}in`;
  root.appendChild(probe); // inside root: everything else in <body> is hidden
  const pageHeight = probe.getBoundingClientRect().height;
  probe.remove();

  // Recompute blank pages from scratch (the option may have changed since the last run).
  root.querySelectorAll('.mgr-blank').forEach((b) => b.remove());

  const students = Array.from(root.querySelectorAll('.mgr-student'));
  let total = 0;
  let blanks = 0;

  students.forEach((student, i) => {
    const pages = countPages(student, pageHeight);
    student.dataset.pages = String(pages);
    total += pages;

    const isLast = i === students.length - 1;
    if (options.duplex && pages % 2 === 1 && !isLast) {
      const blank = document.createElement('div');
      blank.className = 'mgr-blank';
      blank.textContent = 'Blank page for double-sided printing';
      student.after(blank);
      total++;
      blanks++;
    }
  });

  root.querySelector('.mgr-banner').textContent =
    `${course}: ${students.length} students, ${total} pages` +
    (options.duplex ? ` (including ${blanks} blank pages for double-sided printing)` : '') +
    '. In the print dialog keep Paper: Letter, Margins: Default and Scale: Default. Reload the page to return to Moodle.';

  window.scrollTo(0, 0);
  return { count: students.length, pages: total, blanks, title };
})();
