const ASSET_LINKS = [
  {
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: "com.example.krydsord",
      sha256_cert_fingerprints: [
        "56:54:3A:41:1B:F0:D5:EA:97:E0:1D:AF:24:2F:EB:B3:AF:48:29:01:EF:42:2E:E3:AC:ED:FF:ED:98:BF:A2:3C",
        "7D:F7:A1:19:BA:98:E3:44:71:35:33:B1:3B:DF:04:88:30:F6:A6:B9:46:9C:92:2D:CB:95:4A:07:52:65:32:73"
      ]
    }
  }
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/.well-known/assetlinks.json") {
      return new Response(JSON.stringify(ASSET_LINKS, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "public, max-age=3600"
        }
      });
    }

    if (url.pathname.startsWith("/duel/")) {
      const rawCode = decodeURIComponent(url.pathname.slice("/duel/".length)).trim();
      const safeCode = rawCode.replace(/[^a-zA-Z0-9_-]/g, "");

      if (!safeCode) {
        return new Response("Ugyldigt duellink.", { status: 400 });
      }

      const html = `<!DOCTYPE html>
<html lang="da">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>DanKryds – Duelinvitation</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f6f7f9; color: #1a1d21; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 16px; }
    .card { background: #fff; max-width: 400px; width: 100%; padding: 28px 24px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); text-align: center; }
    h1 { font-size: 1.4rem; margin: 0 0 8px; }
    p { color: #525866; line-height: 1.5; margin: 0 0 20px; }
    .code-box { background: #f0f2f5; font-family: monospace; font-size: 1.25rem; font-weight: 700; letter-spacing: 1px; padding: 12px; border-radius: 10px; margin-bottom: 16px; user-select: all; }
    .btn { display: block; width: 100%; box-sizing: border-box; padding: 13px 16px; border-radius: 10px; font-size: 1rem; font-weight: 600; text-decoration: none; border: none; cursor: pointer; margin-bottom: 10px; }
    .btn-primary { background: #2563eb; color: #fff; }
    .btn-secondary { background: #e5e7eb; color: #1a1d21; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Du er udfordret i DanKryds!</h1>
    <p>Åbn duellen direkte i appen, eller kopiér koden og indtast den under <strong>Dueller → Deltag via kode</strong>.</p>
    <div class="code-box">${safeCode}</div>
    <a class="btn btn-primary" href="dankryds://duel/${safeCode}">Åbn i DanKryds</a>
    <button class="btn btn-secondary" onclick="navigator.clipboard.writeText('${safeCode}'); this.textContent='Kode kopieret!'">Kopiér kode</button>
  </div>
</body>
</html>`;

      return new Response(html, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store"
        }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
