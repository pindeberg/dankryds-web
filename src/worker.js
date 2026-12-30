const ASSET_LINKS = [
  {
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: "dk.dankryds.app",
      sha256_cert_fingerprints: [
        "56:54:3A:41:1B:F0:D5:EA:97:E0:1D:AF:24:2F:EB:B3:AF:48:29:01:EF:42:2E:E3:AC:ED:FF:ED:98:BF:A2:3C",
        "7D:F7:A1:19:BA:98:E3:44:71:35:33:B1:3B:DF:04:88:30:F6:A6:B9:46:9C:92:2D:CB:95:4A:07:52:65:32:73"
      ]
    }
  }
];

const DUEL_HEADERS = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff"
};

function badDuelRequest() {
  return new Response("Ugyldigt duellink.", {
    status: 400,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      ...DUEL_HEADERS
    }
  });
}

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
      let rawCode;
      try {
        rawCode = decodeURIComponent(url.pathname.slice("/duel/".length))
          .trim()
          .replace(/\/+$/, "");
      } catch {
        return badDuelRequest();
      }

      if (!/^[a-zA-Z0-9_-]{1,64}$/.test(rawCode)) {
        return badDuelRequest();
      }

      const safeCode = rawCode;

      const html = `<!DOCTYPE html>
<html lang="da">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Duel-invitation i DanKryds</title>
  <meta name="description" content="Du er inviteret til en 1-mod-1 krydsord-duel i DanKryds. Brug invitationskoden i appen for at spille med." />
  <meta name="robots" content="noindex, nofollow" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <style>
    :root {
      --bg: #f6f1e7;
      --surface: #efe7d8;
      --surface-elevated: #faf7f0;
      --text: #1f1b16;
      --muted: #5c5346;
      --accent: #1d4d3e;
      --accent-hover: #14382d;
      --accent-text: #faf7f0;
      --border: #dcd1be;
      --shadow: 0 10px 28px rgba(31, 27, 22, 0.08);
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #131c19;
        --surface: #1b2723;
        --surface-elevated: #23322d;
        --text: #f0e8d8;
        --muted: #b0a899;
        --accent: #c59b48;
        --accent-hover: #d8af5b;
        --accent-text: #131c19;
        --border: #2c3d37;
        --shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
      }
    }
    * { box-sizing: border-box; }
    body {
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      padding: 16px;
      line-height: 1.55;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      max-width: 420px;
      width: 100%;
      padding: 28px 24px;
      border-radius: 16px;
      box-shadow: var(--shadow);
      text-align: center;
    }
    .brand {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--accent);
      letter-spacing: 0.03em;
      margin-bottom: 6px;
    }
    h1 {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 1.5rem;
      margin: 0 0 10px;
      line-height: 1.25;
    }
    p {
      color: var(--muted);
      margin: 0 0 20px;
      font-size: 0.96rem;
    }
    .code-box {
      background: var(--surface-elevated);
      border: 1px solid var(--border);
      color: var(--text);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 1.25rem;
      font-weight: 700;
      letter-spacing: 1px;
      padding: 12px;
      border-radius: 10px;
      margin-bottom: 16px;
      user-select: all;
    }
    .btn {
      display: block;
      width: 100%;
      padding: 13px 16px;
      border-radius: 10px;
      font-family: inherit;
      font-size: 0.98rem;
      font-weight: 600;
      text-decoration: none;
      border: 1px solid transparent;
      cursor: pointer;
      margin-bottom: 10px;
      transition: background-color 0.15s ease;
    }
    .btn-primary { background: var(--accent); color: var(--accent-text); }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-secondary { background: var(--surface-elevated); color: var(--text); border-color: var(--border); }
    .fallback {
      margin-top: 18px;
      padding-top: 16px;
      border-top: 1px solid var(--border);
      font-size: 0.88rem;
      color: var(--muted);
    }
    .fallback a { color: var(--accent); text-underline-offset: 3px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">DanKryds</div>
    <h1>Du er inviteret til 1-mod-1 Duel</h1>
    <p>Åbn duellen direkte i appen, eller kopiér koden og indtast den under <strong>1-mod-1 Dueller → Deltag via kode</strong>.</p>
    <div class="code-box">${safeCode}</div>
    <a class="btn btn-primary" href="dankryds://duel/${safeCode}">Åbn i DanKryds</a>
    <button class="btn btn-secondary" type="button" id="copy-btn" data-code="${safeCode}">Kopiér kode</button>
    <div class="fallback">
      Har du ikke DanKryds endnu? Appen kommer snart til Android – <a href="/">læs mere og få besked ved lancering</a>.
    </div>
  </div>
  <script>
    const btn = document.getElementById("copy-btn");
    btn.addEventListener("click", async () => {
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) {
          throw new Error("Clipboard API unavailable");
        }
        await navigator.clipboard.writeText(btn.dataset.code);
        btn.textContent = "Kode kopieret!";
      } catch {
        btn.textContent = "Markér og kopiér koden ovenfor";
      }
    });
  </script>
</body>
</html>`;

      return new Response(html, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          ...DUEL_HEADERS
        }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
