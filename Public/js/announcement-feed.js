(function () {
  document.documentElement.classList.add('js-announcements');
  const openButton = document.querySelector('[data-open-announcement-form]');
  const formDetails = document.getElementById('post-announcement');
  const titleInput = document.getElementById('announcement-title');
  if (!openButton || !formDetails) return;

  openButton.addEventListener('click', function (event) {
    event.preventDefault();
    formDetails.open = true;
    formDetails.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (titleInput) titleInput.focus({ preventScroll: true });
  });
})();
