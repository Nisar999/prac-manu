export function formatBytes(n = 0) {
  if (!n) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(n) / Math.log(1024)), units.length - 1);
  return `${(n / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`;
}

export function extOf(name = '') {
  const parts = name.split('.');
  return parts.length > 1 ? parts.pop().toLowerCase() : '';
}

// Language used for syntax highlighting
export const PREVIEW_CODE = {
  py: 'python',
  c: 'c',
  h: 'c',
  cpp: 'cpp',
  java: 'java',
  js: 'javascript',
  ts: 'typescript',
  json: 'json',
  sh: 'bash',
  sql: 'sql',
  md: 'markdown',
  txt: 'text',
};

export function previewKind(name, contentType = '') {
  const ext = extOf(name);
  if (ext === 'ipynb') return 'notebook';
  if (ext in PREVIEW_CODE) return 'code';
  if (ext === 'pdf' || contentType === 'application/pdf') return 'pdf';
  if (contentType.startsWith('image/')) return 'image';
  return 'none';
}
