// Background service worker: drives the whole flow.
//
// 1. Work out the course: either the tab is already on the course's grade report, or it is on
//    any other page inside a course (Moodle puts "course-<id>" in the <body> class).
// 2. Load the "all users" view of the user grade report (userid=0).
// 3. Inject print.css + prepare.js, which collect every student's report into a clean,
//    one-student-per-page layout, hide the Moodle page chrome and, if asked, add a blank page
//    after each student whose report has an odd number of pages (for double-sided printing).
// 4. Open Chrome's print dialog.

const REPORT_PATH = '/grade/report/user/index.php';
const PAGE_LOAD_TIMEOUT_MS = 180000; // the all-users view takes ~30-60s on a large course

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'generate') return false;
  generate(msg.tabId, { duplex: !!msg.duplex })
    .then(sendResponse)
    .catch((err) => sendResponse({ ok: false, error: err.message || String(err) }));
  return true; // keep the channel open for the async response
});

function progress(text) {
  // The popup may have closed; ignore "no receiver" errors.
  chrome.runtime.sendMessage({ type: 'progress', text }).catch(() => {});
}

async function generate(tabId, options) {
  const tab = await chrome.tabs.get(tabId);
  // tab.url is only visible for sites in host_permissions (no "tabs" permission needed).
  if (!tab.url) {
    throw new Error('This works on Moodle sites at mrooms3.net. Open a course page there, then try again.');
  }
  const url = new URL(tab.url);

  // Step 1: find the course id.
  const courseId = await findCourseId(tabId, url);
  if (!courseId) {
    throw new Error('Open any page inside a course first, then try again.');
  }

  // Step 2: load the all-users report unless we're already exactly on it.
  const onAllUsers =
    url.pathname === REPORT_PATH &&
    url.searchParams.get('id') === courseId &&
    url.searchParams.get('userid') === '0' &&
    !url.searchParams.get('searchvalue');

  if (!onAllUsers) {
    const allUsers = new URL(url.origin + REPORT_PATH);
    allUsers.searchParams.set('id', courseId);
    allUsers.searchParams.set('userid', '0');
    progress('Loading every student’s grades. On a large course this can take a minute or two…');
    await navigateAndWait(tabId, allUsers.toString());
  }

  // Step 3: build the print layout.
  progress('Laying out the reports and finding page breaks…');
  await chrome.scripting.insertCSS({ target: { tabId }, files: ['print.css'] });
  await chrome.scripting.executeScript({
    target: { tabId },
    func: (opts) => { self.mgrOptions = opts; },
    args: [options],
  });
  const [{ result: info }] = await chrome.scripting.executeScript({
    target: { tabId },
    files: ['prepare.js'],
  });

  if (!info || info.count === 0) {
    throw new Error('No student reports were found on this page.');
  }

  // Step 4: print dialog.
  await chrome.scripting.executeScript({
    target: { tabId },
    func: (title) => {
      document.title = title; // Chrome suggests this as the PDF file name
      setTimeout(() => window.print(), 100);
    },
    args: [info.title],
  });

  const blanks = options.duplex ? `, including ${info.blanks} blank pages` : '';
  return {
    ok: true,
    message: `${info.count} students ready. The print preview should show ${info.pages} pages${blanks}.`,
  };
}

// Returns the course id as a string, or null.
async function findCourseId(tabId, url) {
  if (url.pathname === REPORT_PATH && url.searchParams.get('id')) {
    return url.searchParams.get('id');
  }
  if (!/^https?:$/.test(url.protocol)) return null;

  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => {
        const m = document.body?.className.match(/\bcourse-(\d+)\b/);
        return m ? m[1] : null;
      },
    });
    // course-1 is the site front page, not a real course.
    return result && result !== '1' ? result : null;
  } catch {
    return null; // not a Moodle page we have access to
  }
}

function navigateAndWait(tabId, url) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      chrome.tabs.onUpdated.removeListener(listener);
      reject(new Error('The all-students page took too long to load.'));
    }, PAGE_LOAD_TIMEOUT_MS);

    function listener(id, changeInfo) {
      if (id === tabId && changeInfo.status === 'complete') {
        clearTimeout(timer);
        chrome.tabs.onUpdated.removeListener(listener);
        resolve();
      }
    }

    chrome.tabs.onUpdated.addListener(listener);
    chrome.tabs.update(tabId, { url });
  });
}
