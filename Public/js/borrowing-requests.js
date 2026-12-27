(function () {
  const dialog = document.getElementById('request-detail-dialog');
  if (!dialog) return;

  const decisionForm = document.getElementById('request-decision-form');
  const handoverForm = document.getElementById('request-handover-form');
  const returnForm = document.getElementById('request-return-form');
  const statusBadge = document.getElementById('request-dialog-status');
  const notesRow = document.getElementById('request-dialog-notes-row');
  const adminComment = document.getElementById('request-dialog-admin-comment');
  const commentInput = document.getElementById('request-admin-comment-input');
  const stageMessage = document.getElementById('request-stage-message');

  function setText(id, value) {
    document.getElementById(id).textContent = value || '';
  }

  function confirmationText(timestamp, name, missingText) {
    if (!timestamp) return missingText;
    const date = timestamp.replace('T', ' ').slice(0, 16);
    return name ? date + ' · ' + name : date;
  }

  document.querySelectorAll('[data-view-request]').forEach(function (button) {
    button.addEventListener('click', function () {
      const requestUrl = '/borrowing/requests/' + encodeURIComponent(button.dataset.id);
      const status = button.dataset.status;
      const handoverRequired = button.dataset.handoverRequired === 'true';
      const handoverAt = button.dataset.handoverAt;
      const receivedAt = button.dataset.receivedAt;
      const returnReportedAt = button.dataset.returnReportedAt;
      setText('request-dialog-code', button.dataset.code);
      setText('request-dialog-borrower', button.dataset.borrower);
      setText('request-dialog-school-id', button.dataset.schoolId);
      setText('request-dialog-course', button.dataset.course);
      setText('request-dialog-equipment', button.dataset.equipment + ' × ' + button.dataset.quantity);
      setText('request-dialog-date-needed', button.dataset.dateNeeded);
      setText('request-dialog-return-date', button.dataset.returnDate);
      setText('request-dialog-purpose', button.dataset.purpose);
      setText('request-dialog-notes', button.dataset.notes);
      notesRow.hidden = !button.dataset.notes;

      statusBadge.textContent = button.dataset.displayStatus.replace(/-/g, ' ');
      statusBadge.className = 'request-status request-status--' + button.dataset.displayStatus;
      setText('request-handover-confirmation',
        confirmationText(handoverAt, button.dataset.handoverBy, 'Not recorded'));
      setText('request-receipt-confirmation',
        confirmationText(receivedAt, button.dataset.receivedBy, 'Not confirmed'));
      setText('request-return-report',
        confirmationText(returnReportedAt, button.dataset.returnReportedBy, 'Not reported'));
      setText('request-return-confirmation',
        confirmationText(button.dataset.returnConfirmedAt, button.dataset.returnConfirmedBy, 'Not confirmed'));
      setText('request-dialog-availability',
        'Item availability: ' + button.dataset.available + ' of ' + button.dataset.total + ' available in stock.');

      adminComment.hidden = !button.dataset.adminComment;
      adminComment.textContent = button.dataset.adminComment
        ? 'Admin comment: ' + button.dataset.adminComment
        : '';
      commentInput.value = '';
      decisionForm.action = requestUrl + '/decision';
      handoverForm.action = requestUrl + '/handover';


      decisionForm.hidden = status !== 'pending';
      handoverForm.hidden = !(status === 'approved' && handoverRequired && !handoverAt);
      returnForm.hidden = !(status === 'approved' && returnReportedAt);

      if (status === 'pending') {
        stageMessage.textContent = 'This request is awaiting an administrator decision.';
      } else if (status === 'cancelled') {
        stageMessage.textContent = 'The borrower cancelled this request. No handover is needed.';
      } else if (status === 'rejected') {
        stageMessage.textContent = 'This request was declined.';
      } else if (handoverRequired && !handoverAt) {
        stageMessage.textContent = 'Approved and reserved. Record the handover when the requester receives the equipment.';
      } else if (handoverRequired && !receivedAt) {
        stageMessage.textContent = 'Handover recorded. Waiting for the requester to confirm receipt.';
      } else if (status === 'returned') {
        stageMessage.textContent = 'The administrator confirmed the return. Inventory has been reconciled.';
      } else if (returnReportedAt) {
        stageMessage.textContent = 'The requester reported the return. Review condition in Operations.';
      } else if (button.dataset.displayStatus === 'overdue') {
        stageMessage.textContent = 'This borrowing is overdue. The requester must report the return before you can confirm it.';
      } else if (button.dataset.displayStatus === 'active') {
        stageMessage.textContent = handoverRequired
          ? 'The requester confirmed receipt. Waiting for them to report the return.'
          : 'Existing approved record. The requester can report the return for your confirmation.';
      } else {
        stageMessage.textContent = '';
      }
      dialog.showModal();
    });
  });

  document.querySelectorAll('[data-close-request]').forEach(function (button) {
    button.addEventListener('click', function () {
      dialog.close();
    });
  });

  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) dialog.close();
  });
})();
