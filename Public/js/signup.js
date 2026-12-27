(function () {
  var dialog = document.getElementById('terms-dialog');
  var openButton = document.getElementById('open-terms');
  var closeButton = document.getElementById('close-terms');
  if (!dialog || !openButton || !closeButton) return;

  openButton.addEventListener('click', function (event) {
    event.preventDefault();
    dialog.showModal();
  });

  closeButton.addEventListener('click', function () {
    dialog.close();
  });

  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) dialog.close();
  });
})();
