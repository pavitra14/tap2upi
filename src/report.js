// The pay page sends people here with its own address after the "#", so the
// address never reaches the server. Put it in the email for them.
const mail = document.getElementById('report-email');

if (mail && location.hash.length > 1) {
  let link = '';
  try { link = new URL(decodeURIComponent(location.hash.slice(1)), location.origin); } catch { /* not a link */ }
  if (link && link.origin === location.origin) {
    const body = `Pay link: ${link.href}\n\nWhat happened:\n`;
    mail.href = `mailto:${mail.dataset.email}?subject=${encodeURIComponent('Misused pay link')}&body=${encodeURIComponent(body)}`;
  }
}
