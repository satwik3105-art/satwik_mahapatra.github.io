// Shared helper: estimate reading time from an entry's body/summary text.
function readingTime(item){
  const text = stripHtml((item.body || '') + ' ' + (item.summary || ''));
  const words = text.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return { words, minutes, label: `${minutes} min read` };
}

function stripHtml(html){
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || '';
}
