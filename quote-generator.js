(() => {
  "use strict";

  const money = new Intl.NumberFormat("ko-KR");
  const won = amount => money.format(amount) + "원";
  const field = (label, input) => '<label class="sw-field">' + label + input + '</label>';

  for (const root of document.querySelectorAll('[data-sw-tool="quote-generator"]')) {
    if (root.dataset.swReady) continue;
    root.dataset.swReady = "true";
    root.innerHTML = `
      <form>
        <div class="sw-grid">
          ${field("공급자", '<input name="supplier" maxlength="100" required>')}
          ${field("받는 곳", '<input name="recipient" maxlength="100" required>')}
          ${field("견적일", '<input name="issued" type="date" required>')}
          ${field("유효기간 종료일 (선택)", '<input name="expires" type="date">')}
          ${field("부가세율 (%)", '<input name="rate" type="number" inputmode="decimal" min="0" max="100" step="0.01" value="10" required>')}
        </div>
        ${field("납기·결제 조건 (선택)", '<textarea name="terms" rows="3" maxlength="500"></textarea>')}
        <div data-items></div>
        <div class="sw-actions">
          <button type="button" data-add>품목 추가</button>
          <button type="button" data-sample>예시 불러오기</button>
          <button type="button" data-reset>초기화</button>
        </div>
        <div class="sw-results">
          <div class="sw-result-card"><span>공급가액</span><strong data-net></strong></div>
          <div class="sw-result-card"><span>부가세</span><strong data-tax></strong></div>
          <div class="sw-result-card"><span>총 견적 금액</span><strong class="sw-result-value" data-total></strong></div>
        </div>
        <div class="sw-actions"><button class="sw-primary" type="submit">인쇄 / PDF 저장</button></div>
        <p class="sw-status" role="status"></p>
      </form>`;

    const form = root.querySelector("form");
    const items = form.querySelector("[data-items]");
    const status = form.querySelector(".sw-status");
    const control = name => form.elements.namedItem(name);
    const add = form.querySelector("[data-add]");
    const today = new Date();
    const localDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0")
    ].join("-");

    function readItems() {
      return Array.from(items.children, row => {
        const [name, quantity, unit] = row.querySelectorAll("input");
        const valid = quantity.validity.valid && unit.validity.valid;
        const amount = valid ? BigInt(quantity.value) * BigInt(unit.value) : 0n;
        row.querySelector("output").textContent = valid ? won(amount) : "—";
        return { name: name.value.trim(), quantity: quantity.value, unit: unit.value, amount, valid };
      });
    }

    function update() {
      const lines = readItems();
      const rate = control("rate");
      const valid = rate.validity.valid && lines.every(line => line.valid);
      const net = lines.reduce((sum, line) => sum + line.amount, 0n);
      const tax = valid ? (net * BigInt(Math.round(Number(rate.value) * 100)) + 5000n) / 10000n : 0n;
      for (const [key, amount] of Object.entries({ net, tax, total: net + tax })) {
        form.querySelector("[data-" + key + "]").textContent = valid ? won(amount) : "—";
      }
      add.disabled = lines.length >= 50;
      for (const [index, row] of Array.from(items.children).entries()) {
        row.querySelector("legend").textContent = "품목 " + (index + 1);
        row.querySelector("button").disabled = lines.length === 1;
      }
      status.textContent = valid ? "" : "수량, 단가 및 부가세율의 입력 범위를 확인해 주세요.";
      return { lines, net, tax };
    }

    function addItem(name = "", quantity = "1", unit = "0") {
      const row = document.createElement("fieldset");
      row.style.cssText = "margin:16px 0;padding:12px;border:1px solid var(--sw-line);border-radius:12px";
      row.innerHTML = `
        <legend></legend>
        <div class="sw-grid">
          ${field("품목명", '<input maxlength="100" required>')}
          ${field("수량", '<input type="number" inputmode="numeric" min="1" max="100000" step="1" required>')}
          ${field("세전 단가 (원)", '<input type="number" inputmode="numeric" min="0" max="1000000000" step="1" required>')}
        </div>
        <div class="sw-result-card"><span>품목 금액</span><output aria-live="off"></output></div>
        <button type="button">품목 삭제</button>`;
      const inputs = row.querySelectorAll("input");
      for (const [index, value] of [name, quantity, unit].entries()) inputs[index].value = value;
      row.querySelector("button").addEventListener("click", () => {
        const neighbor = row.nextElementSibling || row.previousElementSibling;
        row.remove();
        update();
        neighbor?.querySelector("input").focus();
      });
      items.append(row);
      return inputs[0];
    }

    function reset(sample = false) {
      form.reset();
      items.replaceChildren();
      control("issued").value = localDate;
      if (sample) {
        control("supplier").value = "스키드 디자인";
        control("recipient").value = "예시 고객사";
        control("terms").value = "시안 확정 후 7일 이내 납품";
        addItem("상세 페이지 디자인", "2", "150000");
        addItem("배너 제작", "1", "50000");
      } else {
        addItem();
      }
      update();
    }

    form.addEventListener("input", update);
    add.addEventListener("click", () => {
      addItem().focus();
      update();
    });
    form.querySelector("[data-sample]").addEventListener("click", () => reset(true));
    form.querySelector("[data-reset]").addEventListener("click", () => reset());

    form.addEventListener("submit", event => {
      event.preventDefault();
      const { lines, net, tax } = update();
      const issued = control("issued").value;
      const expires = control("expires").value;
      if (!control("supplier").value.trim() || !control("recipient").value.trim() ||
          lines.some(line => !line.name)) {
        status.textContent = "공급자, 받는 곳 및 각 품목명을 입력해 주세요.";
        return;
      }
      if (expires && expires < issued) {
        status.textContent = "유효기간 종료일은 견적일과 같거나 이후여야 합니다.";
        control("expires").focus();
        return;
      }

      const popup = window.open("", "_blank");
      if (!popup) {
        status.textContent = "팝업을 허용한 뒤 인쇄 버튼을 다시 눌러 주세요.";
        return;
      }
      popup.opener = null;
      const doc = popup.document;
      doc.open();
      doc.write(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>견적서</title>
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <style>
          @page{size:A4;margin:15mm}
          body{font:15px/1.6 system-ui,sans-serif;color:#192b3c;margin:24px auto;padding:0 12px;max-width:760px;overflow-wrap:anywhere}
          h1{border-bottom:2px solid;padding-bottom:8px}
          table{width:100%;border-collapse:collapse;table-layout:fixed}
          th,td{border:1px solid #aebdcc;padding:6px;text-align:center;vertical-align:middle}
          th:first-child{width:35%}
          tr{break-inside:avoid}
          #terms{white-space:pre-wrap}
          button{font:inherit;margin-bottom:12px;padding:6px 12px}
          @media print{body{margin:0;padding:0}button{display:none}}
        </style></head><body><button id="print" type="button">인쇄 / PDF 저장</button><h1>견적서</h1><div id="details"></div>
        <table><thead><tr><th scope="col">품목</th><th scope="col">수량</th><th scope="col">세전 단가</th><th scope="col">금액</th></tr></thead><tbody></tbody></table>
        <div id="totals"></div><p id="terms"></p></body></html>`);
      doc.close();

      function appendText(parent, tag, value) {
        const element = doc.createElement(tag);
        element.textContent = value;
        parent.append(element);
      }

      const details = doc.querySelector("#details");
      appendText(details, "p", "공급자: " + control("supplier").value.trim());
      appendText(details, "p", "받는 곳: " + control("recipient").value.trim());
      appendText(details, "p", "견적일: " + issued);
      if (expires) appendText(details, "p", "유효기간 종료일: " + expires);
      const table = doc.querySelector("tbody");
      for (const line of lines) {
        const tr = table.insertRow();
        for (const value of [line.name, money.format(BigInt(line.quantity)), won(BigInt(line.unit)), won(line.amount)]) {
          appendText(tr, "td", value);
        }
      }
      const totals = doc.querySelector("#totals");
      appendText(totals, "p", "공급가액: " + won(net));
      appendText(totals, "p", "부가세 (" + control("rate").value + "%): " + won(tax));
      appendText(totals, "h2", "총 견적 금액: " + won(net + tax));
      const terms = control("terms").value.trim();
      if (terms) doc.querySelector("#terms").textContent = "납기·결제 조건: " + terms;
      doc.querySelector("#print").addEventListener("click", () => popup.print());
      popup.requestAnimationFrame(() => popup.print());
    });

    reset();
  }
})();
