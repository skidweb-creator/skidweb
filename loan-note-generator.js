(() => {
  "use strict";

  const money = new Intl.NumberFormat("ko-KR");
  const field = (label, input) => '<label class="sw-field">' + label + input + '</label>';
  const signature = ["채권자", "채무자"];

  for (const root of document.querySelectorAll('[data-sw-tool="loan-note-generator"]')) {
    if (root.dataset.swReady) continue;
    root.dataset.swReady = "true";
    root.innerHTML = `
      <div class="sw-title">차용증 만들기</div>
      <p class="sw-notice">빌린 금액과 합의한 상환 조건을 입력하세요. 입력 내용은 자동 저장되지 않습니다.</p>
      <form>
        <div class="sw-grid">
          ${field("채권자 이름", '<input name="lender" maxlength="100" required>')}
          ${field("채무자 이름", '<input name="borrower" maxlength="100" required>')}
          ${field("차용 원금 (원)", '<input name="principal" type="number" inputmode="numeric" min="1" max="1000000000000" step="1" required>')}
          ${field("차용일", '<input name="borrowed" type="date" required>')}
          ${field("변제기일", '<input name="due" type="date" required>')}
          ${field("작성일", '<input name="written" type="date" required>')}
          ${field("연 이자율 (%)", '<input name="rate" type="number" inputmode="decimal" min="0" max="20" step="0.01" value="0" required>')}
          ${field("상환 방법", '<input name="repayment" maxlength="200" placeholder="예: 변제기일에 계좌이체로 일시 상환" required>')}
        </div>
        ${field("이자 지급일·분할 일정·기타 합의 (선택)", '<textarea name="terms" rows="3" maxlength="800"></textarea>')}
        <p class="sw-note">무이자로 합의했으면 0%를 입력하세요. 이자가 있으면 지급일과 산정 방법을 적으세요.</p>
        <div class="sw-actions">
          <button class="sw-primary" type="submit" value="preview">미리보기</button>
          <button type="submit" value="print">인쇄 / PDF 저장</button>
          <button type="button" data-reset>초기화</button>
        </div>
        <p class="sw-status" role="status"></p>
        <div data-preview hidden></div>
      </form>`;

    const form = root.querySelector("form");
    const status = root.querySelector(".sw-status");
    const preview = root.querySelector("[data-preview]");
    const input = name => form.elements.namedItem(name);
    const value = name => input(name).value.trim();

    function clearPreview() {
      preview.replaceChildren();
      preview.hidden = true;
      status.textContent = "";
    }

    function reset() {
      form.reset();
      const date = new Date();
      input("written").value = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
      ].join("-");
      clearPreview();
    }

    function documentContent(container, fields) {
      const doc = container.ownerDocument;
      function append(tag, text) {
        const element = doc.createElement(tag);
        element.textContent = text;
        container.append(element);
        return element;
      }
      append("h2", "차용증");
      append("p", "채무자 " + fields.borrower + "은(는) 채권자 " + fields.lender +
        "에게서 아래 금액을 차용하였으며, 기재된 조건에 따라 상환하기로 합니다.");
      for (const [label, text] of [
        ["차용 원금", money.format(fields.principal) + "원"],
        ["차용일", fields.borrowed],
        ["변제기일", fields.due],
        ["이자 약정", fields.rate === 0 ? "무이자" : "연 " + fields.rate + "%"],
        ["상환 방법", fields.repayment],
        ["기타 합의", fields.terms],
        ["작성일", fields.written]
      ]) {
        if (text) append("p", label + ": " + text).style.whiteSpace = "pre-wrap";
      }
      for (const label of signature) {
        append("p", label + " " + fields[label === "채권자" ? "lender" : "borrower"] + " (서명) __________________");
      }
    }

    form.addEventListener("input", clearPreview);
    form.querySelector("[data-reset]").addEventListener("click", reset);
    form.addEventListener("submit", event => {
      event.preventDefault();
      const fields = Object.fromEntries(
        ["lender", "borrower", "borrowed", "due", "written", "repayment", "terms"].map(name => [name, value(name)])
      );
      fields.principal = input("principal").valueAsNumber;
      fields.rate = input("rate").valueAsNumber;
      const blank = ["lender", "borrower", "repayment"].find(name => !fields[name]);
      if (blank) {
        status.textContent = "이름과 상환 방법을 입력해 주세요.";
        input(blank).focus();
        return;
      }
      if (fields.due < fields.borrowed) {
        status.textContent = "변제기일은 차용일과 같거나 이후여야 합니다.";
        input("due").focus();
        return;
      }
      if (fields.rate > 0 && !fields.terms) {
        status.textContent = "이자 지급일과 산정 방법을 기타 합의에 적어 주세요.";
        input("terms").focus();
        return;
      }
      if (event.submitter?.value !== "print") {
        preview.replaceChildren();
        documentContent(preview, fields);
        preview.hidden = false;
        status.textContent = "차용증 미리보기를 표시했습니다.";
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
      doc.write(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>차용증</title>
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <style>
          @page{size:A4;margin:18mm}
          body{font:16px/1.7 system-ui,sans-serif;color:#192b3c;margin:24px auto;padding:0 16px;max-width:740px;overflow-wrap:anywhere}
          h2{border-bottom:2px solid;padding-bottom:8px}
          @media print{body{padding:0;margin:0}button{display:none}}
        </style></head><body><button type="button">인쇄 / PDF 저장</button><main></main></body></html>`);
      doc.close();
      documentContent(doc.querySelector("main"), fields);
      doc.querySelector("button").addEventListener("click", () => popup.print());
      popup.requestAnimationFrame(() => popup.print());
    });
    reset();
  }
})();
