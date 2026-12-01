(() => {
  'use strict';
  const $=id=>document.getElementById(id), gallery=$('gallery'), detail=$('detail');

  let rows=[], visibleRows=[], detailRows=[], current=null, frame=0;
  const activeTags=new Set();
  let resourceType='prompt';
  let loading=false,lastLoaded=0,signature='';
  let imageRequest=null, galleryImages=[], detailTrigger=null;
  const results=$('prompt-images-stage');
  const detailPosition=$('detail-position');
  const detailInspector=detail.querySelector('.ld-inspector');
  const coverFacts = window.LuminaUI.coverParameters();
  detailInspector.append(coverFacts.element);
  const kind=row=>row.resource_type==='character'?'人物卡':'提示词';
  const element=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;};
  function layout(){
    frame=0;const width=gallery.clientWidth;if(!width)return;
    const gap=width<600?16:24, columns=Math.max(1,Math.min(6,Math.floor((width+gap)/(230+gap)))), cardWidth=(width-gap*(columns-1))/columns, heights=Array(columns).fill(0);
    for(const card of gallery.children){card.style.width=cardWidth+'px';const col=heights.indexOf(Math.min(...heights));card.style.transform=`translate(${col*(cardWidth+gap)}px,${heights[col]}px)`;heights[col]+=card.offsetHeight+26;}
    gallery.style.height=Math.max(0,...heights)+'px';
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(layout);}
  new ResizeObserver(schedule).observe(gallery);
  function cover(row){
    const box=element('div','cover');
    const fallback=()=>{box.replaceChildren(element('span','fallback-mark','Aa'),element('p','',row.card_summary||row.title||'提示词'));box.classList.add('fallback');box.append(window.LuminaUI.badge(kind(row), 'resource-badge'));schedule();};
    if(/^[a-f0-9]{32}$/.test(row.cover_id||'')){const img=element('img');img.alt='';img.loading='lazy';img.decoding='async';img.src='/api/prompt-covers/'+row.cover_id+'/full';img.onload=()=>{img.dataset.ready="true";schedule();};img.onerror=fallback;box.append(img);}else fallback();
    if(!box.querySelector('.resource-badge'))box.append(window.LuminaUI.badge(kind(row), 'resource-badge'));
    return box;
  }
  function tags(row,target,limit=Infinity){for(const tag of window.promptRatings.normalTags(row).slice(0,limit))target.append(window.LuminaUI.badge(tag, ''));}
  function render(){
    $('new-prompt').hidden=resourceType!=='prompt';
    const query=$('search').value.trim(), rating=document.querySelector('[name="rating"]:checked').value, sort=document.querySelector('[name="sort"]:checked').value;
    const filtered=window.promptSearch.search(rows,query).filter(row=>(!resourceType||row.resource_type===resourceType)&&(!rating||row.content_rating?.level===rating)&&(!activeTags.size||window.promptRatings.normalTags(row).some(tag=>activeTags.has(tag))));
    if(sort==='recent')filtered.sort((a,b)=>(Date.parse(b.last_used_at)||0)-(Date.parse(a.last_used_at)||0));
    if(sort==='title')filtered.sort((a,b)=>(a.title||'').localeCompare(b.title||'','zh-CN',{numeric:true}));
    visibleRows=filtered;
    gallery.replaceChildren();
    for(const row of filtered){
      const card=element('button','card');card.type='button';card.setAttribute('aria-label','查看'+kind(row)+'：'+(row.title||'未命名提示词'));
      const info=element('div','card-info'),heading=element('div','card-heading');heading.append(element('h2','',row.title||'未命名提示词'),window.promptRatings.badge(row, 'rating'));info.append(heading);
      if(row.card_summary)info.append(element('p','card-summary',row.card_summary));const tagList=element('div','card-tags');tags(row,tagList,3);info.append(tagList);card.append(cover(row),info);card.onclick=()=>openDetail(row);gallery.append(card);
    }
    $('reset').hidden=!(query||rating||activeTags.size);$('empty').hidden=!!filtered.length;$('retry').hidden=true;$('empty-message').textContent=rows.length?'没有匹配的资源，试试其他关键词。':'还没有资源。';
    $('rating-label').textContent=window.promptRatings.labels[rating]||'全部分级';
    $('sort-label').textContent={recent:'最近使用',title:'标题 A–Z',relevance:query?'搜索相关度':'最近使用'}[sort];
    $('filter-count').textContent=activeTags.size;$('filter-count').hidden=!activeTags.size;
    for(const input of $('tags').querySelectorAll('input'))input.checked=activeTags.has(input.value);
    schedule();
  }
  const setTags = window.LuminaUI.collectionFilters($('search').closest('.toolbar'), activeTags, render);
  function buildTags(){
    const counts=new Map();for(const row of rows)for(const tag of window.promptRatings.normalTags(row))counts.set(tag,(counts.get(tag)||0)+1);
    setTags([...counts].sort((a,b)=>b[1]-a[1]));
  }
  function openDetail(row,{preserveView=false}={}){
    const sameResource=detail.open&&current?.id===row.id;
    const scrollNodes=[detailInspector,detail.querySelector('.ld-layout'),detail.querySelector('.ld-heading'),results,detail.querySelector('.ld-main')];
    const scrollPositions=scrollNodes.map(node=>node.scrollTop);
    if(!detail.open){detailRows=visibleRows.some(item=>item.id===row.id)?[...visibleRows]:[row];detailTrigger=document.activeElement;}
    current=row;const character=row.resource_type==='character';
    detail.dataset.resourceKind=character?'character':'prompt';
    results.hidden=character;$('prompt-works-heading').hidden=character;$('prompt-id-fact').hidden=character;
    $('detail-kind').textContent=kind(row);
    $('detail-text-heading').textContent=character?'人物提示词':'提示词正文';
    $('edit-prompt').hidden=character;$('copy').hidden=character;$('use').hidden=character;
    $('detail-title').textContent=row.title||'未命名'+kind(row);
    coverFacts.show(character ? null : row.cover_id);
    $('detail-summary').textContent=row.card_summary||'';$('detail-summary').hidden=!row.card_summary;
    $('detail-tags').replaceChildren();tags(row,$('detail-tags'));
    window.promptRatings.badge(row, 'ld-rating', $('detail-rating'));$('detail-rating').hidden=!$('detail-rating').textContent;
    $('detail-tags').parentElement.hidden=!$('detail-tags').children.length&&$('detail-rating').hidden;
    $('copy-status').textContent='';$('copy').disabled=!row.prompt;
    $('detail-type').textContent=kind(row);$('detail-prompt-id').textContent=row.id||'';
    const source=$('detail-source');source.replaceChildren();
    const raw=typeof row.source_url==='string'?row.source_url.trim():'';
    if(!raw)source.textContent='未填写';
    else{
      try{
        const url=new URL(raw);
        if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw new Error('Invalid source');
        const link=element('a','ld-link',url.hostname+' ↗');link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';link.title=raw;link.setAttribute('aria-label','打开来源：'+url.hostname);source.append(link);
      }catch{source.textContent=raw;}
    }
    const cover=$('detail-cover');cover.replaceChildren();cover.hidden=!character;
    if(character){
      if(/^[a-f0-9]{32}$/.test(row.cover_id||'')){const image=element('img');image.src='/api/prompt-covers/'+row.cover_id+'/full';image.alt=row.title||'人物参考图';image.onerror=()=>cover.replaceChildren(element('p','ld-empty','参考图片暂时无法显示'));cover.append(image);}
      else cover.append(element('p','ld-empty','暂无参考图片'));
    }
    const body=$('detail-body');body.replaceChildren();
    for(const [title,content] of [['正面提示词',row.prompt],['负面提示词',row.negative_prompt]]) {
      if(!content)continue;
      const block=element('section','ld-module');
      block.append(element('h4','',title),element('p','',content));body.append(block);
    }
    if(!body.children.length)body.append(element('p','ld-hint','暂无提示词正文。'));
    $('use').href=window.LuminaUI.pageHref('/workbench')+'?prompt_id='+encodeURIComponent(row.id);
    const index=detailRows.findIndex(item=>item.id===row.id);
    detailPosition.textContent=(index+1)+' / '+detailRows.length;
    $('previous').disabled=index<=0;$('next').disabled=index<0||index>=detailRows.length-1;
    if(!detail.open)detail.showModal();
    scrollNodes.forEach((node,index)=>node.scrollTop=preserveView&&sameResource?scrollPositions[index]:0);
    if(!character){if(!preserveView||!sameResource)loadPromptImages(row.id);}else{imageRequest?.abort();galleryImages=[];}
  }
  const imageDate=value=>value?new Date(typeof value==='number'?value*1000:value).toLocaleString():'时间未知';
  const promptGallery = window.LuminaUI.imageGallery(
    $('prompt-image-grid'), () => galleryImages, promptImageCard, 'ld-load-more', results
  );
  function promptImageCard(item,index) {
      const card=element('button','ld-art-card');card.type='button';card.setAttribute('aria-label','查看生成图片 '+(index+1));
      const image=element('img');image.loading='lazy';image.decoding='async';image.alt='生成图片 '+(index+1);
      image.onload=()=>image.dataset.ready='true';image.onerror=()=>{image.remove();const fallback=element('div','ld-image-unavailable','图片文件已不可用');card.prepend(fallback);card.disabled=true;};image.src=item.url;
      const caption=element('div','ld-art-caption');caption.append(element('span','',imageDate(item.created)));
      card.append(image,caption);window.luminaMediaMenu.bind(card,item);card.onclick=()=>openImage(galleryImages.indexOf(item));return card;
  }
  async function loadPromptImages(id){
    imageRequest?.abort();const controller=new AbortController();imageRequest=controller;
    galleryImages=[];promptGallery.refresh();$('prompt-image-count').textContent='';$('prompt-image-status').textContent='正在读取生成记录…';
    try{
      const response=await fetch('/api/prompts/'+encodeURIComponent(id)+'/images',{cache:'no-store',signal:controller.signal});
      if(!response.ok)throw Error('暂时无法读取生成图片，请点击刷新重试。');
      const data=await response.json();if(current?.id!==id||controller.signal.aborted)return;
      galleryImages=Array.isArray(data.images)?data.images.filter(item=>!window.luminaMediaMenu.wasDeleted(item)):[];$('prompt-image-count').textContent=String(galleryImages.length);
      $('prompt-image-status').textContent=galleryImages.length?'':'还没有作品。带入工作台，开始第一张创作。';
      promptGallery.refresh();
    }catch(error){if(error.name!=='AbortError'&&current?.id===id)$('prompt-image-status').textContent=error.message;}
  }
  async function openImage(index){
    if(!galleryImages[index]||!current)return;
    const row=current;
    try{await window.luminaOutputDetails.open(galleryImages,index,{title:row.title,library_prompt_id:row.id,library_prompt:row.prompt},()=>current?.id===row.id&&detail.open);}
    catch{if(current?.id===row.id)$('prompt-image-status').textContent='暂时无法打开作品，请稍后重试。';}
  }
  document.addEventListener('lumina-media-deleted',event=>{
    const media=event.detail,identity=window.luminaMediaMenu.key(media);
    galleryImages=galleryImages.filter(item=>!window.luminaMediaMenu.same(item,media));
    promptGallery.remove(identity);
    $('prompt-image-count').textContent=String(galleryImages.length);
    $('prompt-image-status').textContent=galleryImages.length?'':'还没有作品。带入工作台，开始第一张创作。';
  });
  $('refresh-prompt-images').onclick=()=>{if(current)loadPromptImages(current.id);};
  detail.addEventListener('close',()=>{imageRequest?.abort();if(detailTrigger?.isConnected)detailTrigger.focus({preventScroll:true});});
  $('detail-back').onclick=()=>detail.close();
  function moveDetail(step){const index=detailRows.findIndex(row=>row.id===current?.id),row=detailRows[index+step];if(index>=0&&row)openDetail(row);}
  $('previous').onclick=()=>moveDetail(-1);$('next').onclick=()=>moveDetail(1);
  detail.addEventListener('keydown',event=>{if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.target.closest('input,textarea,select,[contenteditable="true"]'))return;if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();moveDetail(event.key==='ArrowLeft'?-1:1);}});
  $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(current.prompt||'');$('copy-status').textContent='已复制';}catch{$('copy-status').textContent='复制失败，请手动复制';}};
  $('close').onclick=()=>detail.close();detail.addEventListener('click',event=>{if(event.target===detail){const r=detail.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)detail.close();}});
  $('search').addEventListener('input',render);
  $('reset').onclick=()=>{$('search').value='';document.querySelector('[name="rating"][value=""]').checked=true;activeTags.clear();render();};
  async function load(){if(loading)return;loading=true;gallery.setAttribute('aria-busy','true');$('retry').disabled=true;try{const response=await fetch('/api/prompts',{cache:'no-store'});if(!response.ok)throw Error();const next=(await response.json()).map(r=>({...r,resource_type:'prompt'}));const serial=JSON.stringify(next);lastLoaded=Date.now();if(serial!==signature){signature=serial;rows=next;buildTags();render();}else{$('retry').hidden=true;$('empty').hidden=!!visibleRows.length;$('empty-message').textContent=rows.length?'没有匹配的资源，试试其他关键词。':'还没有资源。';}const target=new URLSearchParams(location.search).get('prompt_id');if(target&&!detail.open){const row=rows.find(r=>r.id===target);if(row)openDetail(row);const url=new URL(location.href);url.searchParams.delete('prompt_id');history.replaceState(null,'',url);}}catch{$('empty').hidden=false;$('empty-message').textContent='暂时无法读取提示词库，请重试。';$('retry').hidden=false;}finally{loading=false;gallery.setAttribute('aria-busy','false');$('retry').disabled=false;}}
  for(const button of document.querySelectorAll('[data-type]'))button.onclick=()=>{resourceType=button.dataset.type;for(const other of document.querySelectorAll('[data-type]'))other.setAttribute('aria-pressed',String(other===button));render();};
  const promptOverlay=$('prompt-create-overlay'),promptFrame=$('prompt-create-frame');
  let promptEditorFocus=null,promptEditorId=null;
  function closePromptEditor(){
    promptOverlay.close();promptOverlay.hidden=true;promptFrame.removeAttribute('src');promptEditorId=null;
    if(promptEditorFocus?.isConnected)promptEditorFocus.focus({preventScroll:true});
    load();
  }
  function openPromptEditor(row=null){
    if(promptOverlay.open)return;
    promptEditorFocus=row?$('edit-prompt'):$('new-prompt');promptEditorId=row?.id||null;
    promptFrame.title=row?'编辑提示词':'新建提示词';
    promptFrame.src=window.LuminaUI.pageHref('/workbench')+(row?'?edit_prompt='+encodeURIComponent(row.id):'?new_prompt=1');
    promptOverlay.hidden=false;promptOverlay.showModal();
  }
  $('new-prompt').onclick=()=>openPromptEditor();
  $('edit-prompt').onclick=()=>{if(current?.resource_type==='prompt')openPromptEditor(current);};
  promptOverlay.addEventListener('cancel',event=>{event.preventDefault();closePromptEditor();});
  window.addEventListener('message',event=>{
    if(event.origin!==location.origin||event.source!==promptFrame.contentWindow||!promptOverlay.open)return;
    if(event.data?.type==='reader-draft-saved'){
      const saved=event.data.row;
      if(!saved?.id||typeof saved.prompt!=='string'||promptEditorId&&saved.id!==promptEditorId)return;
      promptEditorId=saved.id;
      const updated={...saved,resource_type:'prompt'},index=rows.findIndex(row=>row.id===saved.id&&row.resource_type==='prompt');
      if(index<0)rows.push(updated);else rows[index]=updated;
      detailRows=detailRows.map(row=>row.id===saved.id&&row.resource_type==='prompt'?updated:row);
      signature=JSON.stringify(rows);buildTags();render();
      if(detail.open&&current?.id===saved.id)openDetail(updated,{preserveView:true});
    }else if(event.data?.type==='reader-draft-closed')closePromptEditor();
    else if(event.data?.type==='reader-draft-error'){
      const message=event.data.message||'暂时无法打开编辑器，请重试。';closePromptEditor();
      if(detail.open)$('copy-status').textContent=message;
      else{$('empty-message').textContent=message;$('empty').hidden=false;}
    }
  });
  $('retry').onclick=load;window.addEventListener('focus',()=>{if(Date.now()-lastLoaded>30000&&!detail.open&&$('prompt-create-overlay').hidden)load();});document.fonts.ready.then(schedule);load();
})();
