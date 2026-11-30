/* ============================================================
   Quiz engine — trắc nghiệm, nhiều đáp án, nhập kết quả
   ============================================================ */
(function () {
  "use strict";

  var uid = 0;

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function norm(s) {
    return String(s == null ? "" : s)
      .toLowerCase()
      .trim()
      .replace(/[“”"‘’]/g, "'")
      .replace(/\s+/g, " ")
      .replace(/\s*([,;:\[\]\(\)])\s*/g, "$1")
      .replace(/\.$/, "");
  }

  function mount(el, questions, opts) {
    opts = opts || {};
    var exam = !!opts.exam;
    var id = "qz" + (++uid);
    var submitted = false;
    var score = 0;

    el.innerHTML =
      '<div class="quiz">' +
      '<div class="quiz-intro">' +
      "<div><h3>" + (exam ? "Bài thi thử" : "Chấm điểm cuối chương") + "</h3>" +
      "<p>" + (exam
        ? "Chọn đáp án cho cả 15 câu rồi nộp một lần. Đáp án và giải thích chỉ hiện sau khi nộp."
        : "Trả lời rồi nộp bài. Mỗi câu đều có giải thích, kể cả khi bạn chọn đúng — vì lý do mới là phần cần nhớ.") +
      "</p></div>" +
      '<div class="quiz-score-badge"><b id="' + id + '-best">' + (opts.best ? opts.best.best + "/" + opts.best.total : "—") + "</b><span>tốt nhất</span></div>" +
      "</div>" +
      '<div id="' + id + '-list"></div>' +
      '<div class="quiz-foot">' +
      '<button class="btn btn-primary" type="button" data-submit>Nộp bài &amp; chấm điểm</button>' +
      '<button class="btn" type="button" data-retry hidden>Làm lại</button>' +
      '<span class="quiz-result" aria-live="polite"></span>' +
      "</div>" +
      "</div>";

    var list = el.querySelector("#" + id + "-list");
    var submitBtn = el.querySelector("[data-submit]");
    var retryBtn = el.querySelector("[data-retry]");
    var resultEl = el.querySelector(".quiz-result");

    function questionHTML(q, i) {
      var name = id + "-q" + i;
      var html = '<div class="q" data-q="' + i + '">' +
        '<div class="q-head"><span class="q-num">' + String(i + 1).padStart(2, "0") + '</span><span class="q-text">' + q.q + "</span></div>" +
        (q.code ? '<pre class="q-code">' + esc(q.code) + "</pre>" : "");

      if (q.type === "input") {
        html += '<div class="q-input-row"><input type="text" name="' + name + '" autocomplete="off" spellcheck="false" placeholder="' +
          esc(q.placeholder || "Nhập kết quả…") + '"><span class="small muted">kết quả in ra / giá trị</span></div>';
      } else {
        html += '<div class="q-options">';
        q.options.forEach(function (o, j) {
          var inputType = q.type === "multi" ? "checkbox" : "radio";
          html += '<label class="q-opt" data-opt="' + j + '">' +
            '<input type="' + inputType + '" name="' + name + '" value="' + j + '">' +
            '<span class="ol">' + String.fromCharCode(65 + j) + "</span>" +
            "<span>" + o + "</span></label>";
        });
        html += "</div>";
      }
      html += '<div class="q-explain" data-explain hidden></div></div>';
      return html;
    }

    function render() {
      list.innerHTML = questions.map(questionHTML).join("");
      submitted = false;
      score = 0;
      submitBtn.hidden = false;
      retryBtn.hidden = true;
      submitBtn.disabled = false;
      resultEl.textContent = "";
      resultEl.className = "quiz-result";
    }

    function readAnswer(i) {
      var q = questions[i];
      var box = list.querySelector('[data-q="' + i + '"]');
      if (q.type === "input") {
        var inp = box.querySelector("input[type=text]");
        return inp ? inp.value : "";
      }
      var checked = Array.prototype.slice.call(box.querySelectorAll("input:checked")).map(function (x) { return Number(x.value); });
      return q.type === "multi" ? checked : (checked.length ? checked[0] : null);
    }

    function isCorrect(q, val) {
      if (q.type === "multi") {
        var numSort = function (a, b) { return a - b; };
        var want = q.answer.slice().sort(numSort).join(",");
        var got = (val || []).slice().sort(numSort).join(",");
        return want === got;
      }
      if (q.type === "input") {
        var accepts = q.accept || (q.answer != null ? [String(q.answer)] : []);
        return accepts.some(function (a) { return norm(a) === norm(val); });
      }
      return val === q.answer;
    }

    function correctText(q) {
      if (q.type === "input") {
        var accepts = q.accept || [String(q.answer)];
        return "Đáp án: <code>" + esc(accepts[0]) + "</code>";
      }
      if (q.type === "multi") {
        return "Cần chọn: " + q.answer.map(function (n) { return "<b>" + String.fromCharCode(65 + n) + "</b>"; }).join(", ");
      }
      return "Đáp án: <b>" + String.fromCharCode(65 + q.answer) + "</b>. " + (q.options[q.answer] || "");
    }

    /* Nút dẫn về mục lý thuyết tương ứng, chỉ hiện sau khi nộp bài. */
    function refButton(q) {
      var lec = q._src || opts.lectureId;
      if (!q.ref || !lec) return "";
      var title = typeof opts.refTitle === "function" ? (opts.refTitle(lec, q.ref) || "") : "";
      return '<button class="btn btn-ghost btn-sm q-ref" type="button" data-ref="' + esc(q.ref) +
        '" data-ref-lec="' + esc(lec) + '">&#8629; Xem lại lý thuyết' + (title ? ": " + esc(title) : "") + "</button>";
    }

    function grade() {
      if (submitted) return;
      var answers = questions.map(function (_, i) { return readAnswer(i); });
      var unanswered = 0;
      answers.forEach(function (val, i) {
        var q = questions[i];
        var empty = q.type === "multi" ? !val.length : (val === "" || val === null);
        if (empty) unanswered++;
      });
      if (unanswered === questions.length) {
        resultEl.className = "quiz-result";
        resultEl.innerHTML = '<span style="color:var(--warn)">Bạn chưa trả lời câu nào — hãy chọn ít nhất một câu trước khi nộp.</span>';
        return;
      }
      score = 0;

      questions.forEach(function (q, i) {
        var val = answers[i];
        var ok = isCorrect(q, val);
        if (ok) score++;

        var box = list.querySelector('[data-q="' + i + '"]');
        var exp = box.querySelector("[data-explain]");
        exp.hidden = false;
        exp.className = "q-explain " + (ok ? "ok" : "bad");
        exp.innerHTML = "<b>" + (ok ? "Đúng." : "Chưa đúng.") + "</b> " +
          (q.type === "input" ? correctText(q) + " " : "") + (q.why || "") + refButton(q);

        box.querySelectorAll("input").forEach(function (inp) { inp.disabled = true; });
        box.querySelectorAll(".q-opt").forEach(function (lab) {
          var j = Number(lab.getAttribute("data-opt"));
          lab.classList.add("disabled");
          var isAns = q.type === "multi" ? q.answer.indexOf(j) >= 0 : q.answer === j;
          if (isAns) lab.classList.add("correct");
          var chosen = q.type === "multi" ? (val || []).indexOf(j) >= 0 : val === j;
          if (chosen && !isAns) lab.classList.add("wrong");
        });
      });

      submitted = true;
      submitBtn.disabled = true;
      retryBtn.hidden = false;

      var pct = Math.round((score / questions.length) * 100);
      resultEl.className = "quiz-result";
      resultEl.innerHTML = "<b>" + score + "/" + questions.length + "</b> (" + pct + "%)" +
        (unanswered ? ' · <span class="muted">' + unanswered + " câu bỏ trống</span>" : "") +
        (pct >= 80 ? ' · <span style="color:var(--good)">nắm tốt</span>' : pct >= 50 ? ' · <span class="muted">nên xem lại các câu sai</span>' : ' · <span style="color:var(--bad)">hãy đọc lại phần lý thuyết tương ứng</span>');

      var badge = el.querySelector("#" + id + "-best");
      if (badge && (!opts.best || score / questions.length >= opts.best.best / opts.best.total)) {
        badge.textContent = score + "/" + questions.length;
      }

      if (typeof opts.onComplete === "function") opts.onComplete(score, questions.length);
      else if (window.OOP_APP) {
        if (exam) window.OOP_APP.recordExam(score, questions.length);
        else if (opts.lectureId) window.OOP_APP.recordQuiz(opts.lectureId, score, questions.length);
      }
    }

    submitBtn.addEventListener("click", grade);
    retryBtn.addEventListener("click", function () {
      if (typeof opts.onRetry === "function") {
        opts.onRetry();
        return;
      }
      render();
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    el.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("[data-ref-lec]") : null;
      if (!btn || !btn.getAttribute("data-ref")) return;
      e.preventDefault();
      if (window.OOP_APP && typeof window.OOP_APP.gotoSection === "function") {
        window.OOP_APP.gotoSection(btn.getAttribute("data-ref-lec"), btn.getAttribute("data-ref"));
      }
    });

    render();
  }

  window.Quiz = { mount: mount, normalize: norm };
})();
