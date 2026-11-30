window.renderModelPackages = function(container, packages, files, query, install) {
  const models = new Map(files.map(file => [file.id, file]));
  for (const pack of packages) {
    if (!pack.label.toLowerCase().includes(query)) continue;
    const parts = pack.files.map(id => models.get(id));
    if (parts.some(part => !part)) continue;
    const missing = parts.filter(part => !part.installed);
    const active = missing.some(part => part.download?.status === 'downloading');
    const failed = missing.find(part => part.download?.status === 'error');
    const bytes = missing.reduce((sum, part) => sum + part.bytes, 0);
    const total = parts.reduce((sum, part) => sum + part.bytes, 0);
    const received = parts.reduce((sum, part) => sum + (part.installed ? part.bytes : part.download?.received || 0), 0);
    const row = document.createElement('section');
    row.className = 'model-package';
    const title = document.createElement('strong');
    title.textContent = pack.label;
    const detail = document.createElement('p');
    detail.className = 'package-detail';
    detail.textContent = failed ? failed.download.error : active ? '正在下载 · ' + Math.floor(received / total * 100) + '%' :
      missing.length ? '需要下载 ' + missing.length + ' 个组件 · ' + (bytes / 1e9).toFixed(1) + ' GB' : '全部组件已安装';
    const button = document.createElement('button');
    button.type = 'button';
    button.disabled = active || !missing.length;
    button.textContent = active ? '下载中' : failed ? '重试下载' : missing.length ? '一键下载' : '已安装';
    button.onclick = async () => {
      button.disabled = true;
      try { await install(pack.id); }
      catch (error) { detail.textContent = error.message; button.disabled = false; }
    };
    row.append(title);
    if (missing.length) {
      button.className = 'secondary';
      row.append(detail, button);
    } else {
      const status = document.createElement('span');
      status.className = 'package-status';
      status.textContent = '已安装';
      status.title = '全部组件已安装';
      row.append(status);
    }
    container.append(row);
  }
};
