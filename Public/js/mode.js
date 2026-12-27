// Light/dark mode for the sign-in and sign-up pages (shares the app's saved choice).
(function () {
  const root = document.documentElement;
  let saved = null;
  try { saved = localStorage.getItem('theme-mode'); } catch (e) {}
  root.dataset.mode = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  document.addEventListener('DOMContentLoaded', function () {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mode-float';
    const label = () => { button.textContent = root.dataset.mode === 'dark' ? 'Light mode' : 'Dark mode'; };
    button.addEventListener('click', function () {
      root.dataset.mode = root.dataset.mode === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme-mode', root.dataset.mode); } catch (e) {}
      label();
    });
    label();
    document.body.appendChild(button);
  });
})();