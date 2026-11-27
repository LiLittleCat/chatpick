// Synthetic DOM and API identity-transition regressions across all supported providers.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { navigatorFixture } from './navigator-fixture.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.CHATPICK_PLAYWRIGHT_MODULE || 'playwright');
const source = navigatorFixture(fs.readFileSync(new URL('../.output/chrome-mv3/content-scripts/navigator.js', import.meta.url), 'utf8'));
const uuid = '11111111-1111-1111-1111-111111111111';

const adapterSpecs = [
  {
    name: 'Gemini',
    host: 'gemini.google.com',
    path: '/app/1111111111111111',
    csp: "require-trusted-types-for 'script'",
    initialIdKind: 'synthetic',
    mount: async (page, items) => {
      await page.evaluate((items) => {
        const feed = document.getElementById('feed');
        feed.replaceChildren();
        items.forEach(({ text, id, answerHeight, heading }) => {
          const container = document.createElement('div');
          container.className = 'conversation-container';
          if (id) container.id = id;
          const uq = document.createElement('user-query');
          const p = document.createElement('p');
          p.className = 'query-text-line';
          p.textContent = text;
          uq.append(p);
          container.append(uq);
          if (heading) {
            const mr = document.createElement('model-response');
            const mc = document.createElement('message-content');
            const md = document.createElement('div');
            md.className = 'markdown';
            if (answerHeight) md.style.minHeight = answerHeight + 'px';
            const h2 = document.createElement('h2');
            h2.textContent = heading;
            md.append(h2);
            mc.append(md);
            mr.append(mc);
            container.append(mr);
          }
          feed.append(container);
        });
      }, items);
    },
    hydrateInPlace: async (page) => {
      await page.evaluate(() => {
        const containers = document.querySelectorAll('#feed .conversation-container');
        containers.forEach((node, index) => {
          node.id = 'turn-' + index;
          const mr = document.createElement('model-response');
          const mc = document.createElement('message-content');
          const md = document.createElement('div');
          md.className = 'markdown';
          const h2 = document.createElement('h2');
          h2.textContent = 'Section ' + index;
          md.append(h2);
          mc.append(md);
          mr.append(mc);
          node.append(mr);
        });
      });
    },
    replaceNodes: async (page, items) => {
      await page.evaluate((items) => {
        const feed = document.getElementById('feed');
        feed.replaceChildren();
        items.forEach(({ text, id, answerHeight, heading }) => {
          const container = document.createElement('div');
          container.className = 'conversation-container';
          if (id) container.id = id;
          const uq = document.createElement('user-query');
          const p = document.createElement('p');
          p.className = 'query-text-line';
          p.textContent = text;
          uq.append(p);
          container.append(uq);
          if (heading) {
            const mr = document.createElement('model-response');
            const mc = document.createElement('message-content');
            const md = document.createElement('div');
            md.className = 'markdown';
            if (answerHeight) md.style.minHeight = answerHeight + 'px';
            const h2 = document.createElement('h2');
            h2.textContent = heading;
            md.append(h2);
            mc.append(md);
            mr.append(mc);
            container.append(mr);
          }
          feed.append(container);
        });
      }, items);
    },
  },
  {
    name: 'Grok',
    host: 'grok.com',
    path: '/c/' + uuid,
    initialIdKind: 'temp',
    mount: async (page, items) => {
      await page.evaluate((items) => {
        const feed = document.getElementById('feed');
        let y = 0;
        feed.innerHTML = items.map((item, index) => {
          const qTop = y;
          y += 180;
          const aHtml = item.heading
            ? `<div data-plane-row="a${index}" style="transform:translateY(${y}px);min-height:${item.answerHeight || 200}px"><div id="response-a${index}"><div data-testid="assistant-message"><div class="response-content-markdown"><h2>${item.heading}</h2></div></div></div></div>`
            : '';
          if (item.heading) y += (item.answerHeight || 200) + 40;
          return `<div data-plane-row="u${index}" style="transform:translateY(${qTop}px)"><div id="${item.id || 'response-temp-' + index}"><div data-testid="user-message"><div class="relative">${item.text}</div></div></div></div>${aHtml}`;
        }).join('');
      }, items);
    },
    hydrateInPlace: async (page) => {
      await page.evaluate(() => {
        document.querySelectorAll('#feed [data-plane-row^="u"]').forEach((row, index) => {
          row.style.transform = `translateY(${index * 420}px)`;
          row.querySelector('[id^="response-"]').id = 'response-u' + index;
          const ans = document.createElement('div');
          ans.dataset.planeRow = 'a' + index;
          const y = (index * 420) + 180;
          ans.style.transform = `translateY(${y}px)`;
          ans.innerHTML = `<div id="response-a${index}"><div data-testid="assistant-message"><div class="response-content-markdown"><h2>Section ${index}</h2></div></div></div>`;
          row.after(ans);
        });
      });
    },
    replaceNodes: async (page, items) => {
      await page.evaluate((items) => {
        const feed = document.getElementById('feed');
        let y = 0;
        feed.innerHTML = items.map((item, index) => {
          const qTop = y;
          y += 180;
          const aHtml = item.heading
            ? `<div data-plane-row="a${index}" style="transform:translateY(${y}px);min-height:${item.answerHeight || 200}px"><div id="response-a${index}"><div data-testid="assistant-message"><div class="response-content-markdown"><h2>${item.heading}</h2></div></div></div></div>`
            : '';
          if (item.heading) y += (item.answerHeight || 200) + 40;
          return `<div data-plane-row="u${index}" style="transform:translateY(${qTop}px)"><div id="${item.id || 'response-u' + index}"><div data-testid="user-message"><div class="relative">${item.text}</div></div></div></div>${aHtml}`;
        }).join('');
      }, items);
    },
  },
  {
    name: 'Perplexity',
    host: 'www.perplexity.ai',
    path: '/search/' + uuid,
    initialIdKind: 'entry',
    mount: async (page, items) => {
      await page.evaluate((items) => {
        const feed = document.getElementById('feed');
        // Include a non-w-full sibling initially so partition() returns null and falls back to data-workflow-entry.
        feed.innerHTML = '<div id="temp-banner">Banner</div>' + items.map((item, index) => {
          const q = `<div class="w-full"><div data-workflow-entry="${index}"><div class="group/user-bubble"><div data-renderer="lm"><p>${item.text}</p></div></div></div></div>`;
          const a = item.heading ? `<div class="w-full"><div data-workflow-final-text><div data-renderer="lm" style="min-height:${item.answerHeight || 200}px"><h2>${item.heading}</h2></div></div></div>` : '';
          return q + a;
        }).join('');
      }, items);
    },
    hydrateInPlace: async (page) => {
      await page.evaluate(() => {
        document.getElementById('temp-banner')?.remove();
        const slots = [...document.querySelectorAll('#feed > .w-full')];
        slots.forEach((slot, index) => {
          const ans = document.createElement('div');
          ans.className = 'w-full';
          ans.innerHTML = `<div data-workflow-final-text><div data-renderer="lm"><h2>Section ${index}</h2></div></div>`;
          slot.after(ans);
        });
      });
    },
    replaceNodes: async (page, items) => {
      await page.evaluate((items) => {
        const feed = document.getElementById('feed');
        feed.innerHTML = items.map((item, index) => {
          const q = `<div class="w-full"><div data-workflow-entry="${index}"><div class="group/user-bubble"><div data-renderer="lm"><p>${item.text}</p></div></div></div></div>`;
          const a = item.heading ? `<div class="w-full"><div data-workflow-final-text><div data-renderer="lm" style="min-height:${item.answerHeight || 200}px"><h2>${item.heading}</h2></div></div></div>` : '';
          return q + a;
        }).join('');
      }, items);
    },
  },
  {
    name: 'Qwen',
    host: 'chat.qwen.ai',
    path: '/c/' + uuid,
    initialIdKind: 'synthetic',
    mount: async (page, items) => {
      await page.evaluate((items) => {
        const feed = document.getElementById('feed');
        feed.innerHTML = items.map((item, index) => {
          const attr = item.id ? ` data-msg-id="${item.id}"` : '';
          const ans = item.heading
            ? `<div class="qwen-chat-message-assistant"><div class="chat-response-message" id="a${index}"><div class="phase-answer"><div class="qwen-markdown" style="min-height:${item.answerHeight || 200}px"><h2>${item.heading}</h2></div></div></div></div>`
            : '';
          return `<div><div class="qwen-chat-message-user"><div class="chat-user-message-container"${attr}><p class="user-message-content">${item.text}</p></div></div>${ans}</div>`;
        }).join('');
      }, items);
    },
    hydrateInPlace: async (page) => {
      await page.evaluate(() => {
        document.querySelectorAll('#feed > div').forEach((wrap, index) => {
          wrap.querySelector('.chat-user-message-container').setAttribute('data-msg-id', 'u' + index);
          const ans = document.createElement('div');
          ans.className = 'qwen-chat-message-assistant';
          ans.innerHTML = `<div class="chat-response-message" id="a${index}"><div class="phase-answer"><div class="qwen-markdown"><h2>Section ${index}</h2></div></div></div>`;
          wrap.append(ans);
        });
      });
    },
    replaceNodes: async (page, items) => {
      await page.evaluate((items) => {
        const feed = document.getElementById('feed');
        feed.innerHTML = items.map((item, index) => {
          const attr = item.id ? ` data-msg-id="${item.id}"` : '';
          const ans = item.heading
            ? `<div class="qwen-chat-message-assistant"><div class="chat-response-message" id="a${index}"><div class="phase-answer"><div class="qwen-markdown" style="min-height:${item.answerHeight || 200}px"><h2>${item.heading}</h2></div></div></div></div>`
            : '';
          return `<div><div class="qwen-chat-message-user"><div class="chat-user-message-container"${attr}><p class="user-message-content">${item.text}</p></div></div>${ans}</div>`;
        }).join('');
      }, items);
    },
  },
  {
    name: 'Qianwen',
    host: 'www.qianwen.com',
    path: '/chat/' + '1'.repeat(32),
    initialIdKind: 'synthetic',
    mount: async (page, items) => {
      await page.evaluate((items) => {
        const feed = document.getElementById('feed');
        feed.innerHTML = items.map((item, index) => {
          const chatAttr = item.id ? `data-chat="${item.id}" data-chat-pos="${1000 + index}"` : 'data-chat=""';
          const ans = item.heading
            ? `<div class="chat-answers-card-wrap" data-chat-answers-wrap="${item.id || ''}" data-offset="0"><div class="answer-common-card"><div class="qk-markdown" style="min-height:${item.answerHeight || 200}px"><h2>${item.heading}</h2></div></div></div>`
            : '';
          return `<div class="chat-round" ${chatAttr}><div class="chat-question-wrap"><div class="message-card-wrap question"><div class="question-text-card">${item.text}</div></div></div>${ans}</div>`;
        }).join('');
      }, items);
    },
    hydrateInPlace: async (page) => {
      await page.evaluate(() => {
        document.querySelectorAll('#feed .chat-round').forEach((round, index) => {
          const id = 'turn-' + index;
          round.setAttribute('data-chat', id);
          round.setAttribute('data-chat-pos', String(1000 + index));
          const ans = document.createElement('div');
          ans.className = 'chat-answers-card-wrap';
          ans.setAttribute('data-chat-answers-wrap', id);
          ans.setAttribute('data-offset', '0');
          ans.innerHTML = `<div class="answer-common-card"><div class="qk-markdown"><h2>Section ${index}</h2></div></div>`;
          round.append(ans);
        });
      });
    },
    replaceNodes: async (page, items) => {
      await page.evaluate((items) => {
        const feed = document.getElementById('feed');
        feed.innerHTML = items.map((item, index) => {
          const chatAttr = item.id ? `data-chat="${item.id}" data-chat-pos="${1000 + index}"` : 'data-chat=""';
          const ans = item.heading
            ? `<div class="chat-answers-card-wrap" data-chat-answers-wrap="${item.id || ''}" data-offset="0"><div class="answer-common-card"><div class="qk-markdown" style="min-height:${item.answerHeight || 200}px"><h2>${item.heading}</h2></div></div></div>`
            : '';
          return `<div class="chat-round" ${chatAttr}><div class="chat-question-wrap"><div class="message-card-wrap question"><div class="question-text-card">${item.text}</div></div></div>${ans}</div>`;
        }).join('');
      }, items);
    },
  },
  {
    name: 'Dots',
    host: 'chatgpt.com',
    path: '/dots/' + uuid,
    initialIdKind: 'synthetic',
    mount: async (page, items) => {
      await page.evaluate((items) => {
        const pane = document.querySelector('.thread-pane');
        pane.innerHTML = items.map((item, index) => {
          const q = `<article class="message-row self" data-message-id="${item.id || ''}"><div class="message-body"><div class="message-text"><p>${item.text}</p></div></div></article>`;
          const a = item.heading
            ? `<article class="message-row" data-message-id="a${index}"><div class="message-body"><div class="message-text" style="min-height:${item.answerHeight || 200}px"><h2>${item.heading}</h2></div></div></article>`
            : '';
          return q + a;
        }).join('');
      }, items);
    },
    hydrateInPlace: async (page) => {
      await page.evaluate(() => {
        const rows = [...document.querySelectorAll('.thread-pane article.message-row.self')];
        rows.forEach((row, index) => {
          row.setAttribute('data-message-id', 'u' + index);
          const ans = document.createElement('article');
          ans.className = 'message-row';
          ans.setAttribute('data-message-id', 'a' + index);
          ans.innerHTML = `<div class="message-body"><div class="message-text"><h2>Section ${index}</h2></div></div>`;
          row.after(ans);
        });
      });
    },
    replaceNodes: async (page, items) => {
      await page.evaluate((items) => {
        const pane = document.querySelector('.thread-pane');
        pane.innerHTML = items.map((item, index) => {
          const q = `<article class="message-row self" data-message-id="${item.id || ''}"><div class="message-body"><div class="message-text"><p>${item.text}</p></div></div></article>`;
          const a = item.heading
            ? `<article class="message-row" data-message-id="a${index}"><div class="message-body"><div class="message-text" style="min-height:${item.answerHeight || 200}px"><h2>${item.heading}</h2></div></div></article>`
            : '';
          return q + a;
        }).join('');
      }, items);
    },
  },
];

function pageShell(spec) {
  const wrapper = spec.name === 'Dots'
    ? '<main class="thread-pane"></main>'
    : '<main id="feed" class="flex flex-col gap-2 message-list-content-container"></main>';
  return `<!doctype html><style>body{margin:0;background:#171717;color:#fafafa}#scroller{height:900px;overflow:auto}#feed,.thread-pane{padding:100px 40px 1400px;width:720px}user-query,model-response,message-content,article{display:block;min-height:120px}h2{margin:0 0 80px}</style><div id="scroller">${wrapper}</div>`;
}

async function openSpecPage(browser, spec) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.route(`https://${spec.host}/**`, route => {
    if (!route.request().isNavigationRequest()) return route.fulfill({ status: 503, body: 'Unexpected request' });
    return route.fulfill({
      contentType: 'text/html',
      headers: spec.csp ? { 'Content-Security-Policy': spec.csp } : {},
      body: pageShell(spec),
    });
  });
  await page.goto(`https://${spec.host}${spec.path}`);
  return { page, errors };
}

const browser = await chromium.launch({ headless: true });
try {
  // 1. In-place ID hydration / transition across DOM-adapter providers.
  for (const spec of adapterSpecs) {
    const { page, errors } = await openSpecPage(browser, spec);
    await spec.mount(page, [
      { text: 'First question', id: spec.initialIdKind === 'temp' ? 'response-temp-0' : '' },
      { text: 'Second question', id: spec.initialIdKind === 'temp' ? 'response-temp-1' : '' },
    ]);
    await page.evaluate(source);
    await page.waitForFunction(() => document.querySelectorAll('#cgpt-toc .cn-item').length === 2);

    await spec.hydrateInPlace(page);
    await page.waitForTimeout(550);
    assert.deepEqual(await page.locator('#cgpt-toc .cn-t').allTextContents(), ['First question', 'Second question'],
      `${spec.name} in-place hydration must not duplicate questions`);
    assert.equal(await page.locator('#cgpt-toc .cn-item.cn-has-sections').count(), 2,
      `${spec.name} both questions must acquire section markers after hydration`);

    await page.locator('#cgpt-toc .cn-item').nth(1).click();
    await page.waitForFunction(() => document.querySelector('#cgpt-sections')?.hidden === false);
    assert.deepEqual(await page.locator('#cgpt-sections .cn-t').allTextContents(), ['Section 1']);
    await page.locator('#cgpt-sections .cn-item').first().click();
    assert(Math.abs(await page.locator('h2').nth(1).evaluate(n => n.getBoundingClientRect().top) - 72) < 2,
      `${spec.name} section jump must land on hydrated heading`);
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`PASS: ${spec.name} in-place identity hydration`);
  }

  // 2. DOM node replacement / re-keying with tall answer shifting Q2 downward.
  for (const spec of adapterSpecs) {
    const { page, errors } = await openSpecPage(browser, spec);
    await spec.mount(page, [
      { text: 'First question', id: spec.initialIdKind === 'temp' ? 'response-temp-0' : '' },
      { text: 'Second question', id: spec.initialIdKind === 'temp' ? 'response-temp-1' : '' },
    ]);
    await page.evaluate(source);
    await page.waitForFunction(() => document.querySelectorAll('#cgpt-toc .cn-item').length === 2);

    await spec.replaceNodes(page, [
      { text: 'First question', id: spec.name === 'Grok' ? 'response-u0' : spec.name === 'Qianwen' ? 'turn-0' : spec.name === 'Gemini' ? 'turn-0' : 'u0', heading: 'Section 0', answerHeight: 800 },
      { text: 'Second question', id: spec.name === 'Grok' ? 'response-u1' : spec.name === 'Qianwen' ? 'turn-1' : spec.name === 'Gemini' ? 'turn-1' : 'u1', heading: 'Section 1', answerHeight: 200 },
    ]);
    await page.waitForTimeout(550);
    assert.deepEqual(await page.locator('#cgpt-toc .cn-t').allTextContents(), ['First question', 'Second question'],
      `${spec.name} DOM replacement must not duplicate questions`);
    assert.equal(await page.locator('#cgpt-toc .cn-item.cn-has-sections').count(), 2,
      `${spec.name} both replaced questions must acquire section markers`);
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`PASS: ${spec.name} DOM replacement reconciliation`);
  }

  // 3. Fallback synthetic node-N remount (recreating nodes still lacking provider IDs).
  for (const spec of adapterSpecs.filter(item => ['Gemini', 'Qwen'].includes(item.name))) {
    const { page, errors } = await openSpecPage(browser, spec);
    await spec.mount(page, [
      { text: 'First question', id: '' },
      { text: 'Second question', id: '' },
    ]);
    await page.evaluate(source);
    await page.waitForFunction(() => document.querySelectorAll('#cgpt-toc .cn-item').length === 2);

    await spec.replaceNodes(page, [
      { text: 'First question', id: '', heading: 'Section 0', answerHeight: 200 },
      { text: 'Second question', id: '', heading: 'Section 1', answerHeight: 200 },
    ]);
    await page.waitForTimeout(550);
    assert.deepEqual(await page.locator('#cgpt-toc .cn-t').allTextContents(), ['First question', 'Second question'],
      `${spec.name} synthetic node-N remount must not duplicate questions`);
    assert.equal(await page.locator('#cgpt-toc .cn-item.cn-has-sections').count(), 2);
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`PASS: ${spec.name} synthetic node-N remount`);
  }

  // 4a. DeepSeek temp non-numeric data-virtual-list-item-key -> numeric ID (DOM fallback & API).
  for (const fallback of [false, true]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.route('https://chat.deepseek.com/**', route => {
      if (route.request().url().includes('/api/v0/chat/history_messages')) {
        if (fallback) return route.fulfill({ status: 503, body: 'Unavailable' });
        return route.fulfill({
          json: {
            code: 0,
            data: {
              biz_code: 0,
              biz_data: {
                chat_session: { current_message_id: 2 },
                chat_messages: [
                  { message_id: 1, parent_id: null, role: 'USER', fragments: [{ type: 'REQUEST', content: 'First question' }] },
                  { message_id: 2, parent_id: 1, role: 'ASSISTANT', fragments: [{ type: 'RESPONSE', content: '## Section 1' }] },
                ],
              },
            },
          },
        });
      }
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><style>body{margin:0}#scroller{height:900px;overflow:auto}#feed{padding:100px 40px 1200px}</style><div id="scroller"><div id="feed"><div data-virtual-list-item-key="temp-1"><div class="ds-message"><div class="ds-collapsible-text">First question</div></div></div></div></div>',
      });
    });
    await page.addInitScript(() => localStorage.setItem('userToken', JSON.stringify({ value: 'fixture' })));
    await page.goto('https://chat.deepseek.com/a/chat/s/deepseek-id-transition');
    await page.evaluate(source);
    await page.waitForFunction(() => document.querySelectorAll('#cgpt-toc .cn-item').length === 1);
    await page.evaluate((fallback) => {
      const feed = document.getElementById('feed');
      const row = feed.firstElementChild;
      row.setAttribute('data-virtual-list-item-key', '1');
      if (fallback) {
        const second = document.createElement('div');
        second.setAttribute('data-virtual-list-item-key', 'temp-2');
        second.innerHTML = '<div class="ds-message"><div class="ds-collapsible-text">Second question</div></div>';
        feed.append(second);
      }
    }, fallback);
    await page.waitForTimeout(550);
    if (fallback) {
      await page.evaluate(() => {
        const second = document.getElementById('feed').children[1];
        second.setAttribute('data-virtual-list-item-key', '3');
      });
      await page.waitForTimeout(550);
      assert.deepEqual(await page.locator('#cgpt-toc .cn-t').allTextContents(), ['First question', 'Second question']);
    } else {
      assert.deepEqual(await page.locator('#cgpt-toc .cn-t').allTextContents(), ['First question']);
    }
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`PASS: DeepSeek ${fallback ? 'DOM fallback' : 'API'} temp key transition`);
  }

  // 4b. Claude data-index in-place change and disconnected row replacement.
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.route('https://claude.ai/**', route => {
      if (route.request().url().includes('/api/organizations/')) return route.fulfill({ status: 503, body: 'Unavailable' });
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><style>body{margin:0}#feed{padding:100px 40px 1200px}</style><main id="feed"><div data-testid="transcript-row" data-index="0"><div data-testid="user-message">First question</div></div><div data-testid="transcript-row" data-index="1"><div data-testid="user-message">Second question</div></div></main>',
      });
    });
    await page.context().addCookies([{ name: 'lastActiveOrg', value: '00000000-0000-0000-0000-000000000001', domain: 'claude.ai', path: '/' }]);
    await page.goto('https://claude.ai/chat/claude-id-transition');
    await page.evaluate(source);
    await page.waitForFunction(() => document.querySelectorAll('#cgpt-toc .cn-item').length === 2);
    // In-place data-index update on the same DOM row.
    await page.evaluate(() => {
      document.querySelectorAll('[data-testid="transcript-row"]')[1].setAttribute('data-index', '2');
    });
    await page.waitForTimeout(550);
    assert.deepEqual(await page.locator('#cgpt-toc .cn-t').allTextContents(), ['First question', 'Second question']);
    // Disconnected row replacement at the same data-index.
    await page.evaluate(() => {
      document.getElementById('feed').innerHTML = '<div data-testid="transcript-row" data-index="0"><div data-testid="user-message">First question</div></div><div data-testid="transcript-row" data-index="2"><div data-testid="user-message">Second question</div></div>';
    });
    await page.waitForTimeout(550);
    assert.deepEqual(await page.locator('#cgpt-toc .cn-t').allTextContents(), ['First question', 'Second question']);
    assert.deepEqual(errors, []);
    await page.close();
    console.log('PASS: Claude data-index in-place change and disconnected replacement');
  }

  // 4c. ChatGPT (API + DOM fallback) temp data-message-id -> server ID (in-place and re-keyed).
  for (const fallback of [false, true]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.route('https://chatgpt.com/**', route => {
      const url = route.request().url();
      if (url.endsWith('/api/auth/session')) return route.fulfill({ json: { accessToken: 'fixture' } });
      if (url.includes('/backend-api/')) {
        if (fallback) return route.fulfill({ status: 503, body: 'Unavailable' });
        return route.fulfill({
          json: {
            current_node: 'u0',
            mapping: { u0: { parent: null, message: { id: 'u0', author: { role: 'user' }, content: { parts: ['First question'] } } } },
          },
        });
      }
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><style>body{margin:0}#feed{padding:100px 40px 1200px}article{min-height:140px}</style><main id="feed"><article data-turn="user"><div data-message-author-role="user" data-message-id="u0">First question</div></article></main>',
      });
    });
    await page.goto('https://chatgpt.com/c/chatgpt-id-transition');
    await page.evaluate(source);
    await page.waitForFunction(() => document.querySelectorAll('#cgpt-toc .cn-item').length === 1);

    await page.evaluate(() => {
      const feed = document.getElementById('feed');
      const art = document.createElement('article');
      art.setAttribute('data-turn', 'user');
      art.innerHTML = '<div data-message-author-role="user" data-message-id="temp-1">Second question</div>';
      feed.append(art);
    });
    await page.waitForTimeout(550);
    assert.deepEqual(await page.locator('#cgpt-toc .cn-t').allTextContents(), ['First question', 'Second question']);

    // In-place ID update.
    await page.evaluate(() => {
      document.querySelector('[data-message-id="temp-1"]').setAttribute('data-message-id', 'u1-mid');
    });
    await page.waitForTimeout(550);
    assert.deepEqual(await page.locator('#cgpt-toc .cn-t').allTextContents(), ['First question', 'Second question']);

    // Disconnected re-keyed DOM replacement.
    await page.evaluate(() => {
      const oldArt = document.querySelectorAll('#feed article')[1];
      const replacement = document.createElement('article');
      replacement.setAttribute('data-turn', 'user');
      replacement.innerHTML = '<div data-message-author-role="user" data-message-id="u1-final">Second question</div>';
      oldArt.replaceWith(replacement);
    });
    await page.waitForTimeout(550);
    assert.deepEqual(await page.locator('#cgpt-toc .cn-t').allTextContents(), ['First question', 'Second question']);
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`PASS: ChatGPT ${fallback ? 'DOM fallback' : 'API'} temp ID transitions`);
  }

  // 5. Negative check: repeated question text remains distinct when mounted together or disjoint.
  {
    const gemini = adapterSpecs.find(s => s.name === 'Gemini');
    const { page, errors } = await openSpecPage(browser, gemini);
    await gemini.mount(page, [
      { text: 'Continue', id: 'turn-0', heading: 'Section 0', answerHeight: 400 },
      { text: 'Continue', id: 'turn-1', heading: 'Section 1', answerHeight: 400 },
    ]);
    await page.evaluate(source);
    await page.waitForFunction(() => document.querySelectorAll('#cgpt-toc .cn-item').length === 2);
    assert.deepEqual(await page.locator('#cgpt-toc .cn-t').allTextContents(), ['Continue', 'Continue']);

    // Disjoint virtualized replacement at a far scroll position must remain a distinct entry.
    await page.evaluate(() => {
      const feed = document.getElementById('feed');
      feed.replaceChildren();
      const spacer = document.createElement('div');
      spacer.style.height = '1800px';
      feed.append(spacer);
      const container = document.createElement('div');
      container.className = 'conversation-container';
      container.id = 'turn-2';
      const uq = document.createElement('user-query');
      const p = document.createElement('p');
      p.className = 'query-text-line';
      p.textContent = 'Continue';
      uq.append(p);
      container.append(uq);
      feed.append(container);
    });
    await page.waitForTimeout(550);
    assert.deepEqual(await page.locator('#cgpt-toc .cn-t').allTextContents(), ['Continue', 'Continue', 'Continue']);
    assert.deepEqual(errors, []);
    await page.close();
    console.log('PASS: repeated question text preserved across connected and disjoint windows');
  }
} finally {
  await browser.close();
}
