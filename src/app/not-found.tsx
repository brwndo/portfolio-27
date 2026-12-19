import Link from 'next/link';

export default function NotFound() {
  return (
    <main style={{padding: '20vh 24px', textAlign: 'center'}}>
      <h1>Page not found</h1>
      <p>
        <Link href="/">Back to the homepage</Link>
      </p>
    </main>
  );
}
