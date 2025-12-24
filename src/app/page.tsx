export default function Home() {
  return (
    <main style={{ padding: '4rem', fontFamily: 'system-ui, sans-serif', lineHeight: '1.6' }}>
      <h1>Currency Converter API</h1>
      <p>This is a <strong>backend-only Next.js API</strong> project.</p>
      <p>No frontend pages are needed — use the API endpoints below:</p>
      <ul style={{ margin: '1rem 0' }}>
        <li><code>POST /api/convert</code> → Convert amount</li>
        <li><code>GET /api/rate?base=NGN&to=USD</code> → Check rate with message</li>
        <li><code>GET /api/currencies</code> → List all supported currencies</li>
      </ul>
      <p>Test with <strong>Postman</strong>, curl, or any HTTP client.</p>
      <small>Server running on Next.js {process.env.NEXT_PUBLIC_VERCEL_ENV || 'local'}</small>
    </main>
  );
}