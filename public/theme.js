(function () {
  try {
    const theme = localStorage.getItem('sb:theme') || 'system';
    const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
    document.querySelector('meta[name=theme-color]').setAttribute('content', dark ? '#14131a' : '#f7f4ee');
  } catch {}
})();
