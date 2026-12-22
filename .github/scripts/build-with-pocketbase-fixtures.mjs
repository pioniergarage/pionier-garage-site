import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';

const collections = new Set(['events', 'startups']);

const server = createServer((request, response) => {
    const url = new URL(request.url, 'http://127.0.0.1');
    const match = /^\/api\/collections\/([^/]+)\/records$/.exec(url.pathname);

    response.setHeader('Content-Type', 'application/json');
    if (request.method !== 'GET' || !match || !collections.has(match[1])) {
        response.writeHead(404).end(
            JSON.stringify({
                message: `No build fixture for ${request.method} ${url.pathname}`,
            })
        );
        return;
    }

    response.end(
        JSON.stringify({
            page: Number(url.searchParams.get('page') || 1),
            perPage: Number(url.searchParams.get('perPage') || 500),
            totalItems: 0,
            totalPages: 0,
            items: [],
        })
    );
});

// Check the built HTML, including the actual language routes and the offline fallback.
async function checkForms() {
    for (const locale of ['de', 'en', 'fr']) {
        for (const page of ['contact', 'partner']) {
            const file = `dist/${locale}/${page}/index.html`;
            const html = await readFile(file, 'utf8');
            assert.doesNotMatch(html, /tally\.so|sentry\.io|data-pg-yes|<(?:script|img|link|iframe|form)\b[^>]*\b(?:src|href|action)=[^>]*form\.taxi/i, file);
            const forms = [...html.matchAll(/<form\b[^>]*data-pg-form="([^"]+)"[^>]*>[\s\S]*?<\/form>/g)];
            assert.equal(forms.length, 1, file);
            const [[form, kind]] = forms;
            assert.equal(kind, page, file);
            assert.match(form, /method="post"/, file);
            assert.doesNotMatch(form, /data-code="[^"]+"/, file);
            assert.match(form, /<fieldset\b[^>]*disabled/, file);
            assert.match(form, /data-preview/, file);
            assert.match(form, /data-fallback/, file);
            assert.ok(form.includes(`href="/${locale}/privacy"`), file);
            assert.ok(form.includes(`name="_lang" value="${locale}"`), file);
            assert.ok(html.includes('mailto:info@pioniergarage.de'), file);
            const contact = page === 'contact';
            for (const name of ['firstName', 'lastName', 'email', 'ownData', ...(contact ? ['message', 'topic'] : ['company'])]) {
                assert.match(form, new RegExp(`name="${name}"[^>]*\\brequired\\b`), file);
            }
            assert.ok(form.includes('name="_gotcha"'), file);
            assert.equal(form.includes('name="phone"'), contact, file);
            assert.equal(form.includes('name="company"'), !contact, file);
            assert.equal(form.includes('name="message"'), contact, file);
        }
    }
}

async function build() {
    try {
        await once(server.listen(0, '127.0.0.1'), 'listening');
        const child = spawn(
            process.execPath,
            [process.env.npm_execpath, 'run', 'build'],
            {
                env: {
                    ...process.env,
                    PUBLIC_FORM_TAXI_CONTACT: '',
                    PUBLIC_FORM_TAXI_PARTNER: '',
                    PUBLIC_POCKETBASE_URL: `http://127.0.0.1:${server.address().port}`,
                },
                stdio: 'inherit',
            }
        );
        const [exitCode] = await once(child, 'exit');
        process.exitCode = exitCode ?? 1;
        if (exitCode === 0) await checkForms();
    } finally {
        server.close();
    }
}

build().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
