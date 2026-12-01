const dialog = document.getElementById('dialog');
const detail = document.getElementById('dialog-detail');
const checkbox = document.getElementById('dialog-checkbox');
const actions = document.getElementById('actions');
let options;
let finished = false;

function reply(index) {
  if (finished || !options) return;
  finished = true;
  for (const button of dialog.querySelectorAll('button')) button.disabled = true;
  window.luminaDialog.respond({
    response: index,
    checkboxChecked: Boolean(options.checkboxLabel) && checkbox.checked
  });
}

window.luminaDialog.onOpen(data => {
  options = data;
  dialog.dataset.size = data.size;
  document.getElementById('dialog-title').textContent = data.message;
  detail.textContent = data.detail;
  if (data.detailRows?.length) {
    const list = document.createElement('dl');
    list.className = 'dialog-choices';
    for (const {label, text} of data.detailRows) {
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = label;
      description.textContent = text;
      list.append(term, description);
    }
    detail.append(list);
  }
  detail.hidden = !detail.hasChildNodes();
  document.getElementById('dialog-check-label').hidden = !data.checkboxLabel;
  document.getElementById('dialog-check-text').textContent = data.checkboxLabel;
  checkbox.checked = data.checkboxChecked;
  actions.replaceChildren();
  data.buttons.forEach((label, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    if (index === data.cancelId) button.classList.add('cancel');
    if (index === data.primaryId) {
      button.classList.add('primary');
      if (data.danger) button.classList.add('danger');
    }
    button.onclick = () => reply(index);
    actions.append(button);
  });
  actions.children[data.defaultId].focus();
});

document.getElementById('close').onclick = () => reply(options?.cancelId);
document.addEventListener('keydown', event => {
  if (!options) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    reply(options.cancelId);
  }
  if (event.key === 'Tab') {
    const first = document.getElementById('close');
    const last = actions.lastElementChild;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});
