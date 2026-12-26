const button = document.getElementById('theme-switch');
const theme = window.tap2upiTheme;

if (button && theme) {
  const show = () => button.setAttribute('aria-pressed', String(theme.isDark()));
  button.hidden = false;
  button.addEventListener('click', () => { theme.set(theme.isDark() ? 'light' : 'dark'); show(); });
  document.documentElement.addEventListener('themechange', show);
  show();
}
