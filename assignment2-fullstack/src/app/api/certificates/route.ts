import { NextRequest, NextResponse } from 'next/server';

const API_BASE = process.env.RUST_API_URL || 'http://localhost:8080';

// Proxy requests to the Rust backend (avoids CORS issues)
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const url = `${API_BASE}/certificates?${sp.toString()}`;

  const res = await fetch(url, { cache: 'no-store' });
  const data = await res.json();

  return NextResponse.json(data, { status: res.status });
}
