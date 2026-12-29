// Download page: links come from the latest GitHub Release, so a new version needs no redeploy.
const REPO = 'duydev/lucky-altar';
const RELEASES = `https://github.com/${REPO}/releases`;

function detect() {
  const agent = navigator.userAgent;
  const touchMac = /Macintosh/.test(agent) && navigator.maxTouchPoints > 1; // iPad
  if (/Android|iPhone|iPad|iPod/.test(agent) || touchMac) return 'phone';
  if (/Windows/.test(agent)) return 'windows';
  if (/Macintosh/.test(agent)) return 'mac';
  if (/Linux/.test(agent) && !/CrOS/.test(agent)) return 'linux';
  return null;
}

/** Puts the visitor's own system first. */
function highlight(os) {
  if (os === 'phone') {
    document.querySelector('#phone').hidden = false;
    return;
  }
  const section = document.querySelector(`[data-os="${os}"]`);
  if (!section) return;
  section.classList.add('mine');
  section.querySelector('h2').append(' · máy của bạn');
  document.querySelector('#systems').prepend(section);
}

function link(slot, href, text) {
  const anchor = document.createElement('a');
  anchor.className = 'button';
  anchor.href = href;
  anchor.textContent = text;
  slot.replaceWith(anchor);
}

async function showLinks() {
  const status = document.querySelector('#status');
  const slots = [...document.querySelectorAll('[data-asset]')];
  try {
    const response = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`);
    if (response.status === 404) {
      status.textContent = 'Bản cài đang được đóng gói, sắp có. Bạn quay lại sau nhé.';
      return;
    }
    if (!response.ok) throw new Error(String(response.status));
    const release = await response.json();
    for (const slot of slots) {
      const asset = release.assets.find((file) => file.name.endsWith(slot.dataset.asset));
      if (asset) link(slot, asset.browser_download_url, slot.textContent.replace(' (sắp có)', ''));
    }
    status.textContent = `Phiên bản mới nhất: ${release.tag_name}`;
  } catch {
    // GitHub unreachable or rate limited: send the visitor to the list of releases.
    status.textContent = 'Chưa lấy được link tải trực tiếp. ';
    const anchor = document.createElement('a');
    anchor.href = RELEASES;
    anchor.textContent = 'Mở trang GitHub Releases';
    status.append(anchor);
    for (const slot of slots) slot.remove();
  }
}

highlight(detect());
showLinks();
