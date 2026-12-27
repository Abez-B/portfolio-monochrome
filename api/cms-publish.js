const {
  OVERRIDES_REPO_PATH,
  sendJson,
  readJsonBody,
  verifyCmsPassword,
  validateCmsPayload,
  parseRepoSlug,
  commitViaGitHubApi,
} = require('../lib/cmsPublishCore');

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const { owner, repo, branch, slug } = parseRepoSlug(process.env);
  const hasPassword = Boolean(process.env.CMS_PASSWORD || process.env.REACT_APP_CMS_PASSWORD);
  const hasToken = Boolean(process.env.GITHUB_TOKEN);

  if (req.method === 'GET') {
    sendJson(res, 200, {
      ok: true,
      mode: 'vercel',
      configured: hasPassword && hasToken,
      hasPassword,
      hasGitHubToken: hasToken,
      repo: slug,
      branch,
    });
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const password = req.headers['x-cms-password'] || body.password;
    const auth = verifyCmsPassword(password, process.env);
    if (!auth.ok) {
      sendJson(res, auth.status, { ok: false, error: auth.error });
      return;
    }

    if (!process.env.GITHUB_TOKEN) {
      sendJson(res, 503, {
        ok: false,
        needsToken: true,
        mode: 'vercel',
        error:
          'GITHUB_TOKEN is not configured in Vercel Environment Variables. Add a repo Contents read/write token to auto-commit & deploy from live /admin.',
      });
      return;
    }

    const { publishedAt, serializedContent } = validateCmsPayload(body.cmsData);
    const commitMessage =
      typeof body.commitMessage === 'string' && body.commitMessage.trim()
        ? body.commitMessage.trim().slice(0, 120)
        : 'chore(cms): publish portfolio updates';

    const committed = await commitViaGitHubApi({
      token: process.env.GITHUB_TOKEN,
      owner,
      repo,
      branch,
      filePath: OVERRIDES_REPO_PATH,
      serializedContent,
      message: commitMessage,
    });

    if (process.env.VERCEL_DEPLOY_HOOK_URL) {
      try {
        await fetch(process.env.VERCEL_DEPLOY_HOOK_URL, { method: 'POST' });
      } catch {
        // GitHub commit already triggers native Vercel CI/CD integration
      }
    }

    sendJson(res, 200, {
      ok: true,
      mode: 'vercel',
      publishedAt,
      committed: true,
      pushed: true,
      via: 'github-api',
      repo: slug,
      branch,
      commitSha: committed.commitSha,
      commitUrl: committed.commitUrl,
    });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      mode: 'vercel',
      error: err instanceof Error ? err.message : 'Failed to publish CMS update.',
    });
  }
};
