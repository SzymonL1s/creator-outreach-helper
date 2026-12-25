// Creator & Brand Outreach Helper: builds prompts for the AI Connect chat. Plain JS, no build step.
(function () {
  'use strict';

  var form = document.getElementById('brief');
  var promptBox = document.getElementById('prompt');
  var statusEl = document.getElementById('status');
  var chat = document.getElementById('aic');
  var presetButtons = Array.prototype.slice.call(document.querySelectorAll('.preset'));
  var current = 'captions';
  var promptEdited = false;

  function value(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function checked(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }

  function brief() {
    return {
      brand: value('brand') || '[brand name]',
      product: value('product') || '[product or campaign]',
      platform: checked('platform'),
      tone: checked('tone'),
      audience: value('audience'),
      language: value('language') || 'English',
      details: value('details'),
    };
  }

  // Platform-specific guidance that goes into every prompt.
  var PLATFORM_NOTES = {
    Instagram: 'Instagram: a strong first line that works before "more", short paragraphs or line breaks, emojis only if they fit the tone, and 8–15 relevant hashtags mixing broad and niche ones.',
    TikTok: 'TikTok: a hook in the first 2 seconds, a conversational caption under 150 characters, a clear call to action, and 3–6 hashtags including one trend-style tag if it fits.',
    LinkedIn: 'LinkedIn: a professional opening line, value or insight for the reader, short paragraphs, no slang, and 3–5 hashtags.',
  };

  function header(b) {
    var lines = [
      'Brand: ' + b.brand,
      'Product / campaign: ' + b.product,
      'Platform: ' + b.platform,
      'Tone: ' + b.tone,
    ];
    if (b.audience) lines.push('Audience: ' + b.audience);
    lines.push('Language of the output: ' + b.language);
    if (b.details) lines.push('Extra details: ' + b.details);
    return lines.join('\n');
  }

  var TASKS = {
    captions: function (b) {
      return [
        'Write 3 different ' + b.platform + ' caption options for the product or campaign above.',
        'For each option give:',
        '- the caption, starting with a hook,',
        '- a call to action,',
        '- a set of hashtags.',
        '',
        'Platform guidance. ' + PLATFORM_NOTES[b.platform],
        'Keep the tone ' + b.tone + '. End with one line saying which option you would post and why.',
      ].join('\n');
    },
    pitch: function (b) {
      return [
        'Write a short brand outreach / collaboration pitch email from a content creator to ' + b.brand + '.',
        'The creator wants to collaborate on ' + b.product + ' on ' + b.platform + '.',
        '',
        'Include:',
        '- 2 subject line options,',
        '- a personal greeting (use [Brand contact name] if unknown),',
        '- a one-line intro of the creator, with placeholders like [your niche] and [follower count / engagement rate] instead of invented numbers,',
        '- why the creator fits this brand and product,',
        '- one or two concrete content ideas for ' + b.platform + ',',
        '- a clear, friendly call to action,',
        '- a short sign-off with [your name] and [your handles].',
        '',
        'Keep it under 180 words, tone ' + b.tone + ', and not pushy.',
      ].join('\n');
    },
    calendar: function (b) {
      return [
        'Create a content calendar for one week (Monday to Sunday) for ' + b.brand + ' on ' + b.platform + ', focused on ' + b.product + '.',
        '',
        'Show it as a table with the columns: Day | Format | Topic / idea | Hook or opening line | Call to action.',
        'Use formats that work on ' + b.platform + ' (for example Reels, carousels, Stories, short videos, text posts).',
        'Mix content types: educational, behind the scenes, product spotlight, community / engagement, and one promotional post.',
        'Keep the tone ' + b.tone + '. After the table, add 3 hashtags that fit the whole week.',
      ].join('\n');
    },
    replies: function (b) {
      var lines = [
        'Write replies to comments and DMs for ' + b.brand + ' on ' + b.platform + ' about ' + b.product + '.',
        '',
      ];
      if (b.details) {
        lines.push('If the extra details above include a real comment or DM, reply to it first with 2 alternative answers.');
        lines.push('Then add replies for these typical situations:');
      } else {
        lines.push('Write a reply for each of these typical situations:');
      }
      lines.push(
        '1. A positive comment or compliment.',
        '2. A question about the product (price, ingredients, shipping or availability). Use placeholders for facts you do not have.',
        '3. A collaboration or PR request from another creator.',
        '4. A negative or unhappy comment: calm, helpful, and moving the issue to DM.',
        '5. A DM asking for a discount or partnership terms.',
        '',
        'Keep each reply short and in a ' + b.tone + ' tone. Add a matching emoji only if it fits the platform and tone.'
      );
      return lines.join('\n');
    },
  };

  function buildPrompt() {
    var b = brief();
    return header(b) + '\n\n' + TASKS[current](b);
  }

  function refresh(force) {
    if (promptEdited && !force) return;
    promptBox.value = buildPrompt();
    promptEdited = false;
  }

  function setStatus(text, isError) {
    statusEl.textContent = text;
    statusEl.classList.toggle('error', Boolean(isError));
    clearTimeout(setStatus.timer);
    setStatus.timer = setTimeout(function () { statusEl.textContent = ''; }, 6000);
  }

  // Brief changes rewrite the prompt.
  form.addEventListener('input', function () { refresh(false); });
  form.addEventListener('change', function () { refresh(false); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  promptBox.addEventListener('input', function () { promptEdited = true; });

  // Preset buttons choose the task and rewrite the prompt.
  presetButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      current = btn.getAttribute('data-preset');
      presetButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      refresh(true);
      setStatus('Prompt ready: ' + btn.querySelector('strong').textContent + '.');
    });
  });

  // Copy, with a fallback for browsers without the async clipboard API (or without permission).
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }

  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(area);
      ok ? resolve() : reject(new Error('copy failed'));
    });
  }

  document.getElementById('copy').addEventListener('click', function () {
    copyText(promptBox.value).then(
      function () { setStatus('Prompt copied. Paste it into the AI chat.'); },
      function () {
        promptBox.focus();
        promptBox.select();
        setStatus('Could not copy automatically. The prompt is selected, press Ctrl+C / Cmd+C.', true);
      }
    );
  });

  // Find the question box of <aiconnect-chat>. The element draws the chat inside an open shadow root
  // (possibly with nested shadow roots), and the question box is a textarea.aic-field-input.
  function findQuestionBox(root) {
    if (!root) return null;
    var direct = root.querySelector('textarea.aic-field-input, textarea[name="question"]');
    if (direct) return direct;
    var all = root.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      if (all[i].shadowRoot) {
        var found = findQuestionBox(all[i].shadowRoot);
        if (found) return found;
      }
    }
    return null;
  }

  // Put text into a React-controlled textarea: set the value through the native setter, then fire "input".
  function fillTextarea(textarea, text) {
    var setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    setter.call(textarea, text);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function waitForQuestionBox(tries) {
    return new Promise(function (resolve) {
      (function check() {
        var box = chat && findQuestionBox(chat.shadowRoot);
        if (box || tries-- <= 0) return resolve(box);
        setTimeout(check, 150);
      })();
    });
  }

  document.getElementById('use').addEventListener('click', function () {
    var text = promptBox.value;
    var defined = window.customElements && customElements.get('aiconnect-chat');
    if (!chat || !defined) {
      copyText(text);
      setStatus('The AI chat did not load. The prompt was copied instead.', true);
      return;
    }
    waitForQuestionBox(20).then(function (box) {
      document.getElementById('chat').scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (!box) {
        // No public way to prefill: fall back to copying, so the visitor can paste it.
        return copyText(text).then(
          function () { setStatus('Could not fill the chat automatically. The prompt is copied, paste it into the chat.'); },
          function () { setStatus('Could not fill the chat. Copy the prompt and paste it into the chat.', true); }
        );
      }
      fillTextarea(box, text);
      setTimeout(function () {
        if (box.value === text) {
          box.focus({ preventScroll: true });
          setStatus('Prompt put in the AI chat. Connect your AI if asked, then press Send.');
        } else {
          copyText(text);
          setStatus('Could not fill the chat automatically. The prompt is copied, paste it into the chat.', true);
        }
      }, 50);
    });
  });

  refresh(true);
})();
