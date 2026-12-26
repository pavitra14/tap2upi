const input = document.getElementById('handle-filter');
const count = document.getElementById('handle-count');
const rows = [...document.querySelectorAll('.handles tbody tr')];

document.querySelector('.handle-filter').hidden = false;
input.addEventListener('input', () => {
  const words = input.value.toLowerCase().replace(/@/g, '').split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const row of rows) {
    const text = row.textContent.toLowerCase();
    row.hidden = !words.every((w) => text.includes(w));
    if (!row.hidden) shown++;
  }
  if (!words.length) count.textContent = '';
  else if (shown) count.textContent = `${shown} of ${rows.length} handles`;
  else count.textContent = 'Not on this list. It may still be real: check it in your UPI app.';
});
