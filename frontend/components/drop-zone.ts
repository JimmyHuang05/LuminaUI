type DropOptions = {
  activeClass: string;
  ready?: () => boolean;
  accepts?: (transfer: DataTransfer) => boolean;
  receive: (transfer: DataTransfer) => void | Promise<void>;
};

// Call receive during the drop event while the browser still exposes the files.
export function bindDropZone(target: HTMLElement, options: DropOptions) {
  let receiving = false;
  const enabled = () => !receiving && (options.ready?.() ?? true);
  function transfer(event: DragEvent) {
    const data = event.dataTransfer;
    if (!data || (options.accepts && !options.accepts(data))) return;
    event.preventDefault();
    event.stopPropagation();
    return data;
  }
  function highlight(event: DragEvent) {
    const data = transfer(event);
    if (!data) return;
    const ready = enabled();
    data.dropEffect = ready ? "copy" : "none";
    target.classList.toggle(options.activeClass, ready);
  }
  target.ondragenter = target.ondragover = highlight;
  target.ondragleave = event => {
    if (!(event.relatedTarget instanceof Node) || !target.contains(event.relatedTarget))
      target.classList.remove(options.activeClass);
  };
  target.ondrop = async event => {
    const data = transfer(event);
    target.classList.remove(options.activeClass);
    if (!data || !enabled()) return;
    receiving = true;
    try {
      await options.receive(data);
    } finally {
      receiving = false;
    }
  };
}
