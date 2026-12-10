import Link from 'next/link';
import { sql } from '@/lib/db';
import { isAdmin } from '@/lib/auth';
import AddSubject from '@/components/AddSubject';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const admin = await isAdmin();
  const subjects = await sql`select id, name from subjects order by name`;

  return (
    <div className="stack">
      <div>
        <h1>Subjects</h1>
        <p className="muted">Choose a subject to see its practicals. Preview any file or download it.</p>
      </div>

      {admin && <AddSubject />}

      {subjects.length === 0 ? (
        <p className="empty">No subjects yet.</p>
      ) : (
        <ul className="grid">
          {subjects.map((s) => (
            <li key={s.id}>
              <Link href={`/subjects/${s.id}`} className="card card-link">
                <h2>{s.name}</h2>
                <span className="muted">10 practicals</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
