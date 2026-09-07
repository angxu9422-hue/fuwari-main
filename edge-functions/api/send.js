/**
 * EdgeOne Pages 边缘函数 - Umami 访问上报代理
 * 文件路径 edge-functions/api/send.js → 处理 /api/send 请求
 *
 * Umami v2 的统计脚本会向「脚本所在源的 /api/send」POST 访问数据。
 * 统计脚本由 edge-functions/script.js 同源代理提供（源为本站），
 * 因此上报请求会打到这里，由本函数转发给自建 Umami 服务器。
 */

const UMAMI_BASE_URL = 'http://123.207.220.12:3000';

export async function onRequest(context) {
  const { request } = context;

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.text();

    const res = await fetch(`${UMAMI_BASE_URL}/api/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': request.headers.get('user-agent') || 'Mozilla/5.0',
        'X-Forwarded-For': request.headers.get('x-forwarded-for') || '',
      },
      body,
    });

    const text = await res.text();
    return new Response(text, {
      status: res.status,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message || 'Internal error' }), {
      status: 502,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  }
}
