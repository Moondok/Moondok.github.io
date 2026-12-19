const viewer = document.getElementById('viewer');
const pan = viewer.querySelector('.pan');
const fullImage = pan.querySelector('img');
document.querySelectorAll('.zoom').forEach(link => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    fullImage.src = link.href;
    fullImage.alt = link.querySelector('img').alt;
    pan.classList.remove('expanded');
    viewer.showModal();
  });
});
viewer.querySelector('button').onclick = () => viewer.close();
viewer.onclick = event => { if (event.target === viewer) viewer.close(); };
fullImage.onclick = event => {
  const x = event.offsetX / fullImage.clientWidth;
  const y = event.offsetY / fullImage.clientHeight;
  if (pan.classList.toggle('expanded')) {
    pan.scrollLeft = fullImage.clientWidth * x - pan.clientWidth / 2;
    pan.scrollTop = fullImage.clientHeight * y - pan.clientHeight / 2;
  }
};

const copy = document.getElementById('copy');
const citation = document.querySelector('pre code');
const label = copy.querySelector('span');
let reset;
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(citation.textContent);
    label.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(citation);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    label.textContent = document.execCommand('copy') ? 'Copied' : 'Selected';
  }
  clearTimeout(reset);
  reset = setTimeout(() => label.textContent = 'Copy', 1800);
};
