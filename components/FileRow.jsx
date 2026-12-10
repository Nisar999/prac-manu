import Link from 'next/link';
import { formatBytes, extOf } from '@/lib/format';
import { DeleteButton } from '@/components/AdminTools';

export default function FileRow({ file, admin }) {
  return (
    <div className="file">
      <div style={{ minWidth: 0 }}>
        <div className="file-name">
          <Link href={`/files/${file.file_id}`}>{file.name}</Link>
        </div>
        <div className="muted" style={{ fontSize: '0.85rem' }}>
          <span className="badge">{extOf(file.name) || 'file'}</span>{' '}
          {formatBytes(file.size)}
        </div>
      </div>
      <div className="row">
        <Link className="btn" href={`/files/${file.file_id}`}>Preview</Link>
        <a className="btn" href={file.download_url || file.url}>Download</a>
        {admin && (
          <DeleteButton
            endpoint={`/api/files/${file.file_id}`}
            label="Delete"
            confirmText={`Delete ${file.name}?`}
          />
        )}
      </div>
    </div>
  );
}
