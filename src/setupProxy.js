const fs = require('fs');
const path = require('path');
const { execFile, execFileSync } = require('child_process');
const { promisify } = require('util');
const {
  OVERRIDES_REPO_PATH,
  sendJson,
  readJsonBody,
  verifyCmsPassword,
  validateCmsPayload,
  parseRepoSlug,
  commitViaGitHubApi,
} = require('../lib/cmsPublishCore');

const execFileAsync = promisify(execFile);

module.exports = function setupProxy(app) {
  const repoRoot = process.cwd();
  const overridesAbsPath = path.join(repoRoot, OVERRIDES_REPO_PATH);
  const isGitRepo = fs.existsSync(path.join(repoRoot, '.git'));

  app.use('/api/cms-publish', async (req, res, next) => {
    if (req.path !== '/' && req.path !== '') {
      next();
      return;
    }

    const { owner, repo, branch, slug } = parseRepoSlug(process.env);
    const hasPassword = Boolean(process.env.CMS_PASSWORD || process.env.REACT_APP_CMS_PASSWORD);
    const hasToken = Boolean(process.env.GITHUB_TOKEN);

    if (req.method === 'GET') {
      sendJson(res, 200, {
        ok: true,
        mode: 'local',
        configured: hasPassword && isGitRepo,
        hasPassword,
        hasGitHubToken: hasToken,
        isGitRepo,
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

      const { publishedAt, serializedContent } = validateCmsPayload(body.cmsData);
      fs.writeFileSync(overridesAbsPath, serializedContent, 'utf8');

      const shouldPush = body.pushToRemote !== false;
      const commitMessage =
        typeof body.commitMessage === 'string' && body.commitMessage.trim()
          ? body.commitMessage.trim().slice(0, 120)
          : 'chore(cms): update portfolio content';

      let committed = false;
      let pushed = false;
      let via = 'local-file';
      let pushError = '';
      let commitSha = '';
      let commitUrl = '';

      if (isGitRepo) {
        execFileSync('git', ['add', '--', OVERRIDES_REPO_PATH], { cwd: repoRoot });
        const statusOut = execFileSync(
          'git',
          ['status', '--porcelain', '--', OVERRIDES_REPO_PATH],
          { cwd: repoRoot, encoding: 'utf8' }
        ).trim();

        if (statusOut) {
          execFileSync(
            'git',
            ['commit', '-m', commitMessage, '--', OVERRIDES_REPO_PATH],
            { cwd: repoRoot }
          );
          committed = true;
          commitSha = execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
            cwd: repoRoot,
            encoding: 'utf8',
          }).trim();
          via = 'local-git';
        }

        if (shouldPush) {
          try {
            await execFileAsync('git', ['push', 'origin', `HEAD:${branch}`], {
              cwd: repoRoot,
              timeout: 25000,
              env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
            });
            pushed = true;
            via = 'git-push';
          } catch (err) {
            pushError =
              err && err.stderr
                ? String(err.stderr).trim().split('\n').slice(-1)[0]
                : err instanceof Error
                ? err.message
                : 'git push failed';

            if (process.env.GITHUB_TOKEN) {
              const apiResult = await commitViaGitHubApi({
                token: process.env.GITHUB_TOKEN,
                owner,
                repo,
                branch,
                filePath: OVERRIDES_REPO_PATH,
                serializedContent,
                message: commitMessage,
              });
              pushed = true;
              via = 'github-api';
              commitSha = apiResult.commitSha || commitSha;
              commitUrl = apiResult.commitUrl || '';
              pushError = '';
            }
          }
        }
      }

      sendJson(res, 200, {
        ok: true,
        mode: 'local',
        publishedAt,
        savedFile: true,
        committed,
        pushed,
        via,
        pushError: pushError || undefined,
        repo: slug,
        branch,
        commitSha: commitSha || undefined,
        commitUrl: commitUrl || undefined,
      });
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        mode: 'local',
        error: err instanceof Error ? err.message : 'Failed to save CMS overrides locally.',
      });
    }
  });
};
