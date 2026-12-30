export function initHjaelpSearch(root: Document) {
  const input = root.querySelector<HTMLInputElement>('#help-q');
  if (!input) return;
  const groups = [...root.querySelectorAll<HTMLElement>('[data-help-group]')];
  const items = [...root.querySelectorAll<HTMLElement>('[data-help-item]')];
  const apply = () => {
    const words = input.value.trim().toLocaleLowerCase('da-DK').split(/\s+/).filter(Boolean);
    let count = 0;
    for (const item of items) {
      item.hidden = !words.every(word => (item.dataset.search ?? '').toLocaleLowerCase('da-DK').includes(word));
      if (!item.hidden) count++;
    }
    for (const group of groups) group.hidden = !group.querySelector('[data-help-item]:not([hidden])');
    const none = root.querySelector<HTMLElement>('[data-help-none]');
    if (none) none.hidden = count > 0;
    const status = root.querySelector('[data-help-count]');
    if (status) status.textContent = `${count} spor`;
  };
  const search = root.querySelector<HTMLElement>('[data-help-search]');
  if (search) search.hidden = false;
  input.addEventListener('input', apply);
  apply();
}
