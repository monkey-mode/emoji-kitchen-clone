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
  
  const url = `https://tenor.googleapis.com/v2/featured?key=${GOOGLE_API_KEY}&client_key=${CLIENT_KEY}&q=${encodeURIComponent(query)}&collection=${COLLECTION}`;

  try {
    const response = await fetch(url, {
      headers: {
        'accept': '*/*',
        'origin': 'https://www.google.com',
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
