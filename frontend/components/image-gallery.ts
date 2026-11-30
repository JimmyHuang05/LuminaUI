export function imageGallery<T>(
  grid: HTMLElement,
  rows: () => T[],
  makeCard: (row: T, index: number) => HTMLElement,
  moreClass: string,
  scrollRoot: HTMLElement | null = null,
) {
  const more = document.createElement("button");
  more.type = "button";
  more.className = moreClass;
  more.textContent = "加载更多";
  more.hidden = true;
  grid.after(more);

  // Cards size to their contents. Measure their actual border box, including
  // captions and missing-image fallbacks, using the grid's current CSS spacing.
  const sizes = new ResizeObserver(entries => {
    const style = getComputedStyle(grid);
    const gap = parseFloat(style.rowGap);
    const unit = parseFloat(style.gridAutoRows) + gap;
    if (!(unit > 0)) return;
    for (const entry of entries) {
      const card = entry.target as HTMLElement;
      const box = entry.borderBoxSize[0];
      if (!box?.inlineSize) continue;
      const span = "span " + Math.ceil((box.blockSize + gap) / unit);
      if (card.style.gridRowEnd !== span) card.style.gridRowEnd = span;
    }
  });
  function append() {
    const data = rows();
    const fragment = document.createDocumentFragment();
    const end = Math.min(grid.childElementCount + 60, data.length);
    for (let index = grid.childElementCount; index < end; index++) {
      const card = makeCard(data[index], index);
      fragment.append(card);
      sizes.observe(card);
    }
    grid.append(fragment);
    more.hidden = end >= data.length;
  }
  more.onclick = append;
  new IntersectionObserver(entries => {
    if (!more.hidden && entries.some(entry => entry.isIntersecting)) append();
  }, { root: scrollRoot, rootMargin: "400px" }).observe(more);
  return {
    refresh() {
      sizes.disconnect();
      grid.replaceChildren();
      append();
    },
    remove(mediaKey: string) {
      for (const card of Array.from(grid.children) as HTMLElement[]) {
        if (card.dataset.mediaKey === mediaKey) {
          sizes.unobserve(card);
          card.remove();
        }
      }
      more.hidden = grid.childElementCount >= rows().length;
    },
  };
}
