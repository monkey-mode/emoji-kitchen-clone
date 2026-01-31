import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const left = searchParams.get('left');
  const right = searchParams.get('right');

  if (!left || !right) {
    return NextResponse.json({ error: 'Missing left or right emoji' }, { status: 400 });
  }

  const query = `${left}_${right}`;
  
  const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
  const CLIENT_KEY = process.env.CLIENT_KEY;
  const COLLECTION = process.env.COLLECTION || 'emoji_kitchen_v6';

  if (!GOOGLE_API_KEY || !CLIENT_KEY) {
      console.error("Missing API configuration");
      return NextResponse.json({ error: "Server Configuration Error" }, { status: 500 });
  }
  
  const url = `https://tenor.googleapis.com/v2/featured?key=${GOOGLE_API_KEY}&client_key=${CLIENT_KEY}&q=${encodeURIComponent(query)}&collection=${COLLECTION}&contentfilter=high`;

  try {
    const response = await fetch(url, {
      headers: {
        'accept': '*/*',
        'accept-language': 'en-US,en;q=0.9',
        'origin': 'https://www.google.com',
        'priority': 'u=1, i',
        'referer': 'https://www.google.com/',
        'sec-ch-ua': '"Not(A:Brand";v="8", "Chromium";v="144", "Google Chrome";v="144"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'cross-site',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36',
        'x-browser-channel': 'stable',
        'x-browser-copyright': 'Copyright 2026 Google LLC. All Rights reserved.',
        'x-browser-year': '2026'
      }
    });

    if (!response.ok) {
       return NextResponse.json({ error: 'Upstream API error' }, { status: response.status });
    }

    const data = await response.json();
    
    // Extract the relevant URL
    if (data.results && data.results.length > 0 && data.results[0].media_formats && data.results[0].media_formats.png_transparent) {
        return NextResponse.json({ 
            url: data.results[0].media_formats.png_transparent.url,
            is_valid: true
        });
    } else {
        return NextResponse.json({ is_valid: false, message: "No combination found" });
    }

  } catch (error) {
    console.error('Proxy error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
