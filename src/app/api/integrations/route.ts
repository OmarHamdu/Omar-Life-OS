import { NextRequest, NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/lib/session';
import { db } from '@/lib/db';

// GET /api/integrations - get all integration configs
export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const platform = searchParams.get('platform');

  const where = platform ? { userId, platform } : { userId };
  const integrations = await db.integrationConfig.findMany({ where });

  return NextResponse.json({ integrations });
}

// PUT /api/integrations - save integration config
export async function PUT(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { platform, config: configData, enabled } = body;

  if (!platform || !configData) {
    return NextResponse.json({ error: 'Platform and config required' }, { status: 400 });
  }

  const existing = await db.integrationConfig.findFirst({ where: { userId, platform } });

  if (existing) {
    await db.integrationConfig.update({
      where: { id: existing.id },
      data: { config: JSON.stringify(configData), enabled: enabled !== false },
    });
  } else {
    await db.integrationConfig.create({
      data: { userId, platform, config: JSON.stringify(configData), enabled: enabled !== false },
    });
  }

  return NextResponse.json({ success: true });
}

// POST /api/integrations/fetch - fetch data from an integration
export async function POST(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { platform, action } = body;

  if (platform === 'youtube') {
    const integration = await db.integrationConfig.findFirst({ where: { userId, platform: 'youtube', enabled: true } });
    if (!integration) return NextResponse.json({ error: 'YouTube not configured' }, { status: 400 });

    const config = JSON.parse(integration.config);
    const apiKey = config.apiKey;
    const channelId = config.channelId;

    if (!apiKey) return NextResponse.json({ error: 'YouTube API key not set' }, { status: 400 });

    try {
      let url = `https://www.googleapis.com/youtube/v3/channels?part=statistics,snippet&id=${channelId || ''}&key=${apiKey}`;
      
      if (action === 'search' && config.channelName) {
        const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(config.channelName)}&type=channel&key=${apiKey}`;
        const searchRes = await fetch(searchUrl);
        const searchData = await searchRes.json();
        if (searchData.items?.[0]?.snippet?.channelId) {
          url = `https://www.googleapis.com/youtube/v3/channels?part=statistics,snippet&id=${searchData.items[0].snippet.channelId}&key=${apiKey}`;
        }
      }

      const res = await fetch(url);
      const data = await res.json();
      return NextResponse.json({ data });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to fetch YouTube data';
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  }

  if (platform === 'github') {
    const integration = await db.integrationConfig.findFirst({ where: { userId, platform: 'github', enabled: true } });
    if (!integration) return NextResponse.json({ error: 'GitHub not configured' }, { status: 400 });

    const config = JSON.parse(integration.config);
    const token = config.token;
    const username = config.username;

    if (!token || !username) return NextResponse.json({ error: 'GitHub credentials not set' }, { status: 400 });

    try {
      const res = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=10`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github.v3+json' },
      });
      const data = await res.json();
      return NextResponse.json({ data });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to fetch GitHub data';
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  }

  if (platform === 'trello') {
    const integration = await db.integrationConfig.findFirst({ where: { userId, platform: 'trello', enabled: true } });
    if (!integration) return NextResponse.json({ error: 'Trello not configured' }, { status: 400 });

    const config = JSON.parse(integration.config);
    const apiKey = config.apiKey;
    const token = config.token;
    const boardId = config.boardId;

    if (!apiKey || !token) return NextResponse.json({ error: 'Trello credentials not set' }, { status: 400 });

    try {
      const res = await fetch(`https://api.trello.com/1/boards/${boardId || 'me'}/cards?key=${apiKey}&token=${token}`);
      const data = await res.json();
      return NextResponse.json({ data });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to fetch Trello data';
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  }

  return NextResponse.json({ error: 'Unsupported platform' }, { status: 400 });
}

// DELETE /api/integrations
export async function DELETE(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

  await db.integrationConfig.deleteMany({ where: { id, userId } });
  return NextResponse.json({ success: true });
}
