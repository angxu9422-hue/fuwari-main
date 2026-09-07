/**
 * EdgeOne Pages 边缘函数 - Umami 统计脚本代理
 * 文件路径 edge-functions/script.js → 处理 /script.js 请求
 *
 * 作用：网站是 HTTPS，而自建 Umami（http://123.207.220.12:3000）是 HTTP，
 * 浏览器混合内容策略会直接拦截 <script src="http://...">。
 * 通过本边缘函数同源代理统计脚本，脚本内的上报地址也会跟随本站源，
 * 由 edge-functions/api/send.js 接收后转发给 Umami。
 */

const UMAMI_BASE_URL = 'http://123.207.220.12:3000';

export async function onRequest() {
  try {
    const res = await fetch(`${UMAMI_BASE_URL}/script.js`);

    if (!res.ok) {
      return new Response(`/* umami script fetch failed: ${res.status} */`, {
        status: 502,
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    const body = await res.text();
    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    return new Response(`/* umami script proxy error: ${error.message || 'unknown'} */`, {
      status: 502,
      headers: {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
      },
    });
  }
}
