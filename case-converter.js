(() => {
  'use strict';
  function init(root) {
    if (root.dataset.swCaseReady === '1') return;
    const source = root.querySelector('[data-case-source]');
    const output = root.querySelector('[data-case-output]');
    const status = root.querySelector('[data-case-status]');
    const buttons = [...root.querySelectorAll('[data-case-action]')];
    if (!source || !output || !status || !buttons.length) return;
    root.dataset.swCaseReady = '1';
    let mode = 'upper';
    let revision = 0;
    function render(message = '') {
      revision++;
      output.value = mode === 'upper'
        ? source.value.toUpperCase()
        : source.value.toLowerCase();
      buttons.forEach(button => {
        const action = button.dataset.caseAction;
        if (action === 'upper' || action === 'lower') {
          button.setAttribute('aria-pressed', String(action === mode));
          button.style.backgroundColor = action === mode ? '#276749' : '#ecf5ef';
          button.style.color = action === mode ? '#fff' : '#174c34';
        }
        if (action === 'copy') button.disabled = output.value.length === 0;
      });
      status.textContent = message || (source.value
        ? '변환 완료 · ' + (mode === 'upper' ? '대문자' : '소문자')
        : '변환할 텍스트를 입력하세요.');
    }
    async function copy() {
      const value = output.value;
      if (!value) return;
      const current = revision;
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
          copied = true;
        }
      } catch (_) {}
      if (!copied && current === revision) {
        output.focus();
        output.select();
        try { copied = document.execCommand('copy'); } catch (_) {}
      }
      if (current === revision) status.textContent = copied
        ? '변환 결과를 복사했습니다.'
        : '결과가 선택되었습니다. 직접 복사해 주세요.';
    }
    source.addEventListener('input', () => render());
    buttons.forEach(button => button.addEventListener('click', () => {
      const action = button.dataset.caseAction;
      if (action === 'upper' || action === 'lower') {
        mode = action;
        render();
      } else if (action === 'copy') {
        void copy();
      } else if (action === 'example') {
        source.value = 'Hello World!\nTistory Blog 2026';
        render();
        source.focus();
      } else if (action === 'reset') {
        source.value = '';
        mode = 'upper';
        render('초기화되었습니다.');
        source.focus();
      }
    }));
    render();
  }
  function start() {
    document.querySelectorAll('[data-sw-tool="case-converter"]').forEach(init);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else start();
})();