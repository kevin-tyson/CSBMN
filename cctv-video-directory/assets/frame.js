// Fit each directory frame to the height its page reports.
addEventListener('message', e => {
  for (const frame of document.querySelectorAll('.cctv-directory-frame')) {
    if (e.source === frame.contentWindow && e.data?.type === 'cctv-height') frame.style.height = e.data.height + 'px';
  }
});
