const crypto = require('crypto');

const DEFAULT_REPO = 'Abez-B/portfolio-monochrome';
const DEFAULT_BRANCH = 'main';
const OVERRIDES_REPO_PATH = 'src/cms/cmsOverrides.json';

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(body);
}

function readJsonBody(req, maxBytes = 2 * 1024 * 1024) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return Promise.resolve(req.body);
  }
  if (typeof req.body === 'string') {
    return Promise.resolve().then(() => JSON.parse(req.body || '{}'));
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Request payload exceeds maximum allowed size.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON request body.'));
      }
    });
    req.on('error', (err) => reject(err));
  });
}

function sha256Buffer(value) {
  return crypto.createHash('sha256').update(String(value), 'utf8').digest();
}

function verifyCmsPassword(candidate, env = process.env) {
  const expected = env.CMS_PASSWORD || env.REACT_APP_CMS_PASSWORD;
  if (!expected) {
    return {
      ok: false,
      status: 503,
      error: 'CMS_PASSWORD is not configured on the server.',
    };
  }
  if (typeof candidate !== 'string' || !candidate) {
    return {
      ok: false,
      status: 401,
      error: 'Missing CMS authentication password.',
    };
  }
  const matches = crypto.timingSafeEqual(sha256Buffer(candidate), sha256Buffer(expected));
  if (!matches) {
    return {
      ok: false,
      status: 401,
      error: 'Invalid CMS password.',
    };
  }
  return { ok: true };
}

function validateCmsPayload(rawData) {
  if (!rawData || typeof rawData !== 'object' || Array.isArray(rawData)) {
    throw new Error('cmsData must be a non-empty JSON object.');
  }
  if (!rawData.hero || typeof rawData.hero !== 'object' || !Array.isArray(rawData.projects)) {
    throw new Error('cmsData must contain valid hero and projects sections.');
  }
  const publishedAt = Date.now();
  const payload = {
    publishedAt,
    data: rawData,
  };
  return {
    publishedAt,
    payload,
    serializedContent: JSON.stringify(payload, null, 2) + '\n',
  };
}

function parseRepoSlug(env = process.env) {
  const raw = (env.CMS_GITHUB_REPO || DEFAULT_REPO).trim();
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(raw)) {
    throw new Error('Invalid CMS_GITHUB_REPO format; expected owner/repo.');
  }
  const [owner, repo] = raw.split('/');
  const branch = (env.CMS_GITHUB_BRANCH || DEFAULT_BRANCH).trim() || DEFAULT_BRANCH;
  return { owner, repo, branch, slug: raw };
}

async function commitViaGitHubApi({
  token,
  owner,
  repo,
  branch,
  filePath = OVERRIDES_REPO_PATH,
  serializedContent,
  message = 'chore(cms): update portfolio content',
  fetchImpl = global.fetch,
}) {
  if (!token) {
    const err = new Error('GITHUB_TOKEN is not configured.');
    err.code = 'MISSING_GITHUB_TOKEN';
    throw err;
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('Global fetch is unavailable in this Node runtime.');
  }

  const encodedPath = filePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const baseUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'portfolio-cms-publisher',
  };

  let existingSha;
  const getRes = await fetchImpl(`${baseUrl}?ref=${encodeURIComponent(branch)}`, {
    method: 'GET',
    headers,
  });

  if (getRes.ok) {
    const existing = await getRes.json();
    if (existing && typeof existing.sha === 'string') {
      existingSha = existing.sha;
    }
  } else if (getRes.status !== 404) {
    const detail = await getRes.text().catch(() => '');
    throw new Error(`GitHub lookup failed (${getRes.status}): ${detail || getRes.statusText}`);
  }

  const putRes = await fetchImpl(baseUrl, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message,
      content: Buffer.from(serializedContent, 'utf8').toString('base64'),
      branch,
      ...(existingSha ? { sha: existingSha } : {}),
    }),
  });

  if (!putRes.ok) {
    const detail = await putRes.text().catch(() => '');
    throw new Error(`GitHub commit failed (${putRes.status}): ${detail || putRes.statusText}`);
  }

  const result = await putRes.json();
  return {
    commitSha: result?.commit?.sha || '',
    commitUrl: result?.commit?.html_url || '',
  };
}

module.exports = {
  DEFAULT_REPO,
  DEFAULT_BRANCH,
  OVERRIDES_REPO_PATH,
  sendJson,
  readJsonBody,
  verifyCmsPassword,
  validateCmsPayload,
  parseRepoSlug,
  commitViaGitHubApi,
};
