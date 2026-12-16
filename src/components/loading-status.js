export function createLoadingStatus(panel) {
  const status = panel.querySelector('[role=status]');
  const bar = panel.querySelector('progress');
  let failed = false;
  let label = '';
  return {
    translate(text) {
      label = text.loading;
      status.textContent = failed ? text.artUnavailable : label;
    },
    progress(completed, total) {
      failed = false;
      status.textContent = label;
      bar.hidden = !total;
      bar.max = total || 1;
      bar.value = completed;
      panel.hidden = !total;
    },
    finish(results, text) {
      failed = results.some(result => result.error);
      bar.hidden = true;
      panel.hidden = !failed;
      status.textContent = failed ? text.artUnavailable : '';
    },
  };
}
