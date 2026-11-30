(() => {
  const validId = id => typeof id === 'string' && /^[a-f0-9]{32}$/.test(id);
  const coverURL = (id, size = 'thumb') => validId(id) && ['thumb','full'].includes(size) ? `/api/prompt-covers/${id}/${size}` : null;
  const matchesPrompt = (job, row) => row?.id && (job.library_prompt_id || job.library_prompt?.id) ? row.id === (job.library_prompt_id || job.library_prompt?.id) : !!row?.prompt && (job.base_prompt || job.prompt || '').trim() === row.prompt.trim();
  if (typeof module !== 'undefined' && module.exports) { module.exports = {coverURL, matchesPrompt}; return; }
  const el = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  function button(text, action) {
    const b = el('button','secondary',text); b.type = 'button'; b.onclick = action; return b;
  }
  function placeholder() {
    const box = el('span','prompt-cover-empty');
    box.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 4 4"/></svg>';
    box.append(el('span','', '设置封面')); return box;
  }
  function thumbnail(row, onClick, size = 'full') {
    const b = button('',onClick); b.className = 'prompt-cover';
    b.setAttribute('aria-label', (coverURL(row.cover_id) ? '查看封面：' : '设置封面：') + row.title);
    b.title = coverURL(row.cover_id) ? '点击放大封面' : '点击设置封面';
    b.append(placeholder());
    const src = coverURL(row.cover_id, size);
    if (src) {
      const image = el('img'); image.alt = row.title + ' · 提示词封面'; image.loading = 'lazy'; image.decoding = 'async';
      image.onload = () => b.classList.add('has-cover');
      image.onerror = () => { image.remove(); b.classList.remove('has-cover'); b.title = '封面文件不可用，可在编辑中重新设置'; };
      image.src = src; b.append(image);
    }
    return b;
  }
  async function preview(row) {
    const source=coverURL(row.cover_id,'full');
    if(!source)return;
    try{const resolved=await api(`/api/prompt-covers/${row.cover_id}/source`);showLightbox(resolved.url,resolved.job);}
    catch{showLightbox(source);}
  }
  function editor(row, onBusy) {
    let id = row?.cover_id || null, ratio = row?.recommended_ratio || null, pending = false;
    const root = el('section','prompt-cover-editor');
    const box = el('div','prompt-cover-editor-preview');
    const status = el('p','prompt-cover-note');
    status.setAttribute('role','status');
    status.hidden = true;
    root.append(box,status);
    function render() {
      const cover = thumbnail({title:row?.title || '提示词',cover_id:id},pick);
      cover.title = id ? '重新设置封面' : '设置封面';
      cover.setAttribute('aria-label',cover.title);
      box.replaceChildren(cover);
    }
    async function pick() {
      if (pending) return;
      pending = true;
      onBusy(true);
      status.hidden = true;
      try {
        const result = await api('/api/prompt-covers/pick',{method:'POST'});
        if (result.cover_id) {
          id = result.cover_id;
          ratio = result.recommended_ratio;
          render();
          root.dispatchEvent(new CustomEvent('coverchange',{bubbles:true}));
        }
      } catch (error) {
        status.textContent = error.message;
        status.hidden = false;
      } finally {
        pending = false;
        onBusy(false);
        box.querySelector('button').focus({preventScroll:true});
      }
    }
    render();
    return {element:root,value:() => id,ratio:() => ratio};
  }
  window.promptCovers = {thumbnail,preview,editor};
})();
