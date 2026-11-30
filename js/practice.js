/* ============================================================
   Bài tập thực hành — editor + Pyodide runner + tự chấm
   ============================================================ */
(function () {
  "use strict";

  var PYODIDE_VERSION = "0.26.4";
  var PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v" + PYODIDE_VERSION + "/full/";
  var pyodidePromise = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function loadPyodide() {
    if (pyodidePromise) return pyodidePromise;
    pyodidePromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = PYODIDE_URL + "pyodide.js";
      function fail(err) {
        pyodidePromise = null;
        if (s.parentNode) s.parentNode.removeChild(s);
        reject(err);
      }
      s.onload = function () {
        if (!window.loadPyodide) return fail(new Error("Pyodide không khởi động được."));
        window.loadPyodide({ indexURL: PYODIDE_URL }).then(resolve, fail);
      };
      s.onerror = function () {
        fail(new Error("Không tải được Pyodide. Lần chạy đầu tiên cần kết nối mạng."));
      };
      document.head.appendChild(s);
    });
    return pyodidePromise;
  }

  function runChecks(code, tests) {
    return loadPyodide().then(function (py) {
      py.globals.set("__oop_code", code);
      py.globals.set("__oop_tests", tests);
      var raw = py.runPython(
        "import io, contextlib, traceback, json\n" +
        "_ns = {'__name__': '__main__'}\n" +
        "_buf = io.StringIO()\n" +
        "_ok = True\n" +
        "_err = ''\n" +
        "try:\n" +
        "    with contextlib.redirect_stdout(_buf):\n" +
        "        exec(compile(__oop_code, '<code>', 'exec'), _ns)\n" +
        "        exec(compile(__oop_tests, '<tests>', 'exec'), _ns)\n" +
        "except BaseException:\n" +
        "    _ok = False\n" +
        "    _err = traceback.format_exc()\n" +
        "json.dumps({'ok': _ok, 'out': _buf.getvalue(), 'err': _err})\n"
      );
      return JSON.parse(raw);
    });
  }

  function draftKey(lectureId, exId) { return "oop-lab-code/" + lectureId + "/" + exId; }

  function getDraft(lectureId, exId) {
    try { return localStorage.getItem(draftKey(lectureId, exId)); } catch (e) { return null; }
  }

  function setDraft(lectureId, exId, code) {
    try { localStorage.setItem(draftKey(lectureId, exId), code); } catch (e) { /* ignore */ }
  }

  /* Sinh file main.py chạy được: code của người học ở cấp module,
     toàn bộ test case bọc trong main() để tự in PASS / FAIL. */
  function buildTestFile(code, tests) {
    var body = String(tests || "")
      .replace(/\s+$/, "")
      .split("\n")
      .map(function (line) { return line ? "        " + line : ""; })
      .join("\n");

    return [
      "# main.py — dán vào IDE rồi chạy: python main.py",
      "",
      "# ---------- code của bạn ----------",
      String(code || "").replace(/\s+$/, ""),
      "",
      "",
      "# ---------- test case (giống bài chấm trên web) ----------",
      "def main() -> None:",
      "    import traceback",
      "",
      "    try:",
      body,
      "    except AssertionError:",
      '        print("FAIL: an assertion did not pass (see traceback below)")',
      "        traceback.print_exc()",
      "        return",
      "    except Exception:",
      '        print("FAIL: the code raised an error (see traceback below)")',
      "        traceback.print_exc()",
      "        return",
      '    print("PASS: all test cases passed")',
      "",
      "",
      'if __name__ == "__main__":',
      "    main()",
      ""
    ].join("\n");
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(area);
      if (ok) resolve();
      else reject(new Error("Trình duyệt chặn copy."));
    });
  }

  /* ---------- Phân tích kết quả kiểu LeetCode ---------- */

  var ERROR_KINDS = {
    AssertionError: "Sai kết quả — một điều kiện kiểm tra không đúng",
    SyntaxError: "Lỗi cú pháp — code không biên dịch được",
    IndentationError: "Lỗi thụt lề",
    TabError: "Trộn tab và dấu cách khi thụt lề",
    NameError: "Dùng tên chưa được định nghĩa",
    UnboundLocalError: "Biến cục bộ dùng trước khi gán",
    AttributeError: "Thiếu attribute/method, hoặc gán vào property chỉ đọc",
    TypeError: "Sai kiểu hoặc gọi hàm sai tham số",
    ValueError: "Giá trị không hợp lệ — exception ném ra không đúng chỗ",
    KeyError: "Không tìm thấy key trong dict",
    IndexError: "Truy cập ngoài phạm vi",
    ZeroDivisionError: "Chia cho 0",
    RecursionError: "Đệ quy vô hạn",
    NotImplementedError: "Method còn là stub, chưa cài đặt",
    StopIteration: "Iterator đã hết phần tử",
    FrozenInstanceError: "Gán vào dataclass frozen",
    OverflowError: "Số quá lớn",
    UnicodeEncodeError: "Không mã hoá được ký tự khi in"
  };

  function countCases(tests) {
    var lines = String(tests || "").split("\n");
    var n = 0;
    for (var i = 0; i < lines.length; i++) {
      if (/^\s*assert\b/.test(lines[i])) n++;
    }
    return n;
  }

  /* ---------- đọc câu assert để lấy kỳ vọng / nhận được ---------- */

  function dedent(text) {
    var lines = String(text || "").split("\n");
    var indents = lines.filter(function (l) { return l.trim(); }).map(function (l) {
      return l.match(/^\s*/)[0].length;
    });
    var min = indents.length ? Math.min.apply(null, indents) : 0;
    return lines.map(function (l) { return l.slice(min); }).join("\n").replace(/\s+$/, "");
  }

  /* Lấy trọn một câu lệnh từ dòng bắt đầu (assert có thể xuống dòng trong [ ]). */
  function statementAt(lines, startLine) {
    var start = startLine - 1;
    if (start < 0 || start >= lines.length) return "";
    var depth = 0, quote = "", esc = false, out = [], done = false;
    for (var i = start; i < lines.length && !done && out.length < 40; i++) {
      var line = lines[i];
      out.push(line);
      for (var j = 0; j < line.length; j++) {
        var ch = line[j];
        if (quote) {
          if (esc) { esc = false; continue; }
          if (ch === "\\") { esc = true; continue; }
          if (ch === quote) quote = "";
          continue;
        }
        if (ch === '"' || ch === "'") { quote = ch; continue; }
        if (ch === "#") break;
        if ("([{".indexOf(ch) >= 0) depth++;
        else if (")]}".indexOf(ch) >= 0) depth--;
      }
      if (depth <= 0 && !quote && !/\\\s*$/.test(line)) done = true;
    }
    return dedent(out.join("\n"));
  }

  function splitTop(text, sep) {
    var out = [], depth = 0, quote = "", esc = false, cur = "";
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (quote) {
        cur += ch;
        if (esc) esc = false;
        else if (ch === "\\") esc = true;
        else if (ch === quote) quote = "";
        continue;
      }
      if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
      if ("([{".indexOf(ch) >= 0) depth++;
      else if (")]}".indexOf(ch) >= 0) depth--;
      if (ch === sep && depth === 0) { out.push(cur); cur = ""; continue; }
      cur += ch;
    }
    out.push(cur);
    return out;
  }

  function findTopOp(text, op) {
    var depth = 0, quote = "", esc = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (quote) {
        if (esc) esc = false;
        else if (ch === "\\") esc = true;
        else if (ch === quote) quote = "";
        continue;
      }
      if (ch === '"' || ch === "'") { quote = ch; continue; }
      if ("([{".indexOf(ch) >= 0) { depth++; continue; }
      if (")]}".indexOf(ch) >= 0) { depth--; continue; }
      if (depth !== 0 || text.substr(i, op.length) !== op) continue;
      if (op === "is") {
        var before = text[i - 1] || " ";
        if (/[\w.]/.test(before) || /^is\s+not\b/.test(text.substr(i, 7))) continue;
      }
      return i;
    }
    return -1;
  }

  /* Tách `assert <vế trái> == <kỳ vọng>, <msg>`; trả null nếu không phải assert. */
  function assertDetails(stmt) {
    var text = String(stmt || "").trim();
    if (!/^assert\b/.test(text)) return null;
    var parts = splitTop(text.slice(6).trim(), ",");
    var expr = parts[0].trim();
    var msg = parts.length > 1 ? parts.slice(1).join(",").trim() : "";
    var at = findTopOp(expr, "==");
    if (at < 0) at = findTopOp(expr, "is");
    if (at < 0) return { expected: "", call: expr, msg: msg };
    return { expected: expr.slice(at + 2).trim(), call: expr.slice(0, at).trim(), msg: msg };
  }

  /* Đọc traceback: lỗi ném ra từ code hay từ test, dòng nào, test thứ mấy. */
  function analyzeFailure(res, code, tests) {
    var text = String(res.err || "");
    var codeLines = String(code || "").split("\n");
    var testLines = String(tests || "").split("\n");

    var codeLine = 0, testLine = 0, deepest = "";
    var frame = /File "<(code|tests)>", line (\d+)/g;
    var m;
    while ((m = frame.exec(text))) {
      if (m[1] === "code") codeLine = +m[2];
      else testLine = +m[2];
      deepest = m[1];
    }

    var lines = text.trim().split("\n");
    var lastLine = lines.length ? lines[lines.length - 1] : "";
    var em = /^([A-Za-z_][A-Za-z0-9_.]*)(?::\s*([\s\S]*))?$/.exec(lastLine);
    var excType = em ? em[1].split(".").pop() : "Error";
    var excMsg = em && em[2] ? em[2].trim() : "";

    var total = 0, passed = 0, atCase = false;
    testLines.forEach(function (line, i) {
      if (!/^\s*assert\b/.test(line)) return;
      total++;
      if (testLine && i + 1 < testLine) passed++;
      if (testLine === i + 1) atCase = true;
    });

    var raisedIn = deepest === "code" ? "code" : (testLine ? "tests" : "runner");
    var source = "";
    if (raisedIn === "code" && codeLine) source = statementAt(codeLines, codeLine);
    else if (testLine) source = statementAt(testLines, testLine);

    var testStmt = testLine ? statementAt(testLines, testLine) : "";
    var parts = (excType === "AssertionError" && testStmt) ? assertDetails(testStmt) : null;
    var actual = "", note = "";
    if (parts && parts.msg) {
      if (/^[A-Za-z]{0,2}['"]/.test(parts.msg)) note = excMsg;
      else actual = excMsg;
    }

    return {
      excType: excType, excMsg: excMsg, codeLine: codeLine, testLine: testLine,
      raisedIn: raisedIn, atCase: atCase, total: total, passed: passed,
      caseIndex: Math.min(passed + 1, total || passed + 1),
      source: source,
      expected: parts ? parts.expected : "",
      call: parts ? parts.call : "",
      actual: actual, note: note,
      traceback: text
    };
  }

  function shortenTrace(text) {
    var lines = String(text || "").trim().split("\n");
    if (lines.length <= 26) return lines.join("\n");
    return lines.slice(0, 8).join("\n") + "\n…\n" + lines.slice(-18).join("\n");
  }

  function passPanel(total, out) {
    var stdout = String(out || "").trim();
    return '<div class="check-detail">' +
      '<div class="ch"><span class="badge ok">Pass</span><b>' +
      (total ? total + "/" + total + " test case đạt" : "Tất cả kiểm tra đạt") + "</b></div>" +
      (stdout ? '<div class="srcwrap"><span>stdout</span><pre class="src">' + esc(stdout) + "</pre></div>" : "") +
      "</div>";
  }

  function failResult(res, code, tests) {
    var info = analyzeFailure(res, code, tests);
    var stdout = String(res.out || "").trim();
    var title, where;

    if (info.raisedIn === "code" && info.atCase) {
      title = "Lỗi trong code của bạn khi chạy test #" + info.caseIndex +
        (info.total ? "/" + info.total : "");
      where = "code của bạn, dòng " + info.codeLine + " (gọi từ test dòng " + info.testLine + ")";
    } else if (info.raisedIn === "code") {
      title = "Lỗi trong code của bạn";
      where = "code của bạn, dòng " + info.codeLine;
    } else if (info.atCase) {
      title = "Sai ở test #" + info.caseIndex + (info.total ? "/" + info.total : "");
      where = "test case, dòng " + info.testLine;
    } else if (info.testLine) {
      title = "Lỗi ở phần chuẩn bị dữ liệu, trước test #" + info.caseIndex +
        (info.total ? "/" + info.total : "");
      where = "test case, dòng " + info.testLine;
    } else {
      title = "Không chạy được test";
      where = "—";
    }

    var kind = ERROR_KINDS[info.excType] || "Ngoại lệ không mong đợi";
    var hint = "";
    if (info.excType === "AssertionError" && /^None$/.test(info.excMsg)) {
      hint = '<div class="tip">Kết quả là <code>None</code>: có thể hàm còn để <code>...</code> hoặc thiếu <code>return</code>.</div>';
    } else if (info.excType === "AttributeError" && /object has no attribute/.test(info.excMsg)) {
      hint = '<div class="tip">Object thiếu attribute đó: kiểm tra xem đã gán trong <code>__init__</code> chưa, và tên có đúng chính tả.</div>';
    }

    var html = '<div class="check-detail">' +
      '<div class="ch"><span class="badge bad">Fail</span><b>' + esc(title) + "</b></div>" +
      "<dl>" +
      "<dt>Test</dt><dd>" + (info.total ? "#" + info.caseIndex + " / " + info.total : "—") +
      (info.atCase ? "" : ' <span class="dim">(lỗi trước khi tới test này)</span>') + "</dd>" +
      "<dt>Đã đạt</dt><dd><span class=\"ok-line\">" + info.passed + "</span>" +
      (info.total ? " / " + info.total : "") + " test trước đó</dd>" +
      "<dt>Loại lỗi</dt><dd><code>" + esc(info.excType) + "</code> — " + esc(kind) + "</dd>" +
      (info.expected ? "<dt>Kỳ vọng</dt><dd><code>" + esc(info.expected) + "</code></dd>" : "") +
      (info.actual ? "<dt>Nhận được</dt><dd><code>" + esc(info.actual) + "</code></dd>" : "") +
      (info.note ? "<dt>Ghi chú</dt><dd>" + esc(info.note) + "</dd>" : "") +
      (info.excMsg && !info.actual && !info.note ? "<dt>Python báo</dt><dd>" + esc(info.excMsg) + "</dd>" : "") +
      "<dt>Vị trí</dt><dd>" + esc(where) + "</dd>" +
      "</dl>" + hint +
      (info.source ? '<div class="srcwrap"><span>Đoạn gây lỗi</span><pre class="src">' + esc(info.source) + "</pre></div>" : "") +
      (stdout ? '<div class="srcwrap"><span>stdout trước khi lỗi</span><pre class="src">' + esc(stdout) + "</pre></div>" : "") +
      "<details><summary>Traceback đầy đủ</summary><pre class=\"src\">" + esc(shortenTrace(info.traceback)) + "</pre></details>" +
      "</div>";

    return { status: title + " · " + info.excType, html: html };
  }

  function mountList(host, lecture, opts) {
    host.innerHTML = "";
    lecture.exercises.forEach(function (ex, i) {
      var wrap = document.createElement("div");
      wrap.className = "exercise";
      var solved = opts.isSolved(ex.id);
      var manual = !!ex.manual;
      var saved = getDraft(lecture.id, ex.id);

      wrap.innerHTML =
        '<div class="ex-head">' +
        '<div class="ex-kicker"><span class="tag">Bài ' + (i + 1) + "</span><span>" + esc(ex.file || "bài tập") + "</span></div>" +
        "<h4>" + esc(ex.title) + "</h4><p>" + ex.brief + "</p></div>" +
        '<div class="ex-body">' +
        '<ol>' + ex.tasks.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ol>" +
        (ex.expected ? '<div class="ex-expected"><div class="eh">Kết quả mong đợi</div><pre>' + esc(ex.expected) + "</pre></div>" : "") +
        (manual
          ? '<ul class="checklist">' + (ex.checklist || []).map(function (c) { return "<li>" + c + "</li>"; }).join("") + "</ul>"
          : '<div class="editor-wrap"><div class="editor-bar"><span class="file">' + esc(ex.file || "bài.py") + "</span><span>Python 3.12</span>" +
            '<span class="editor-actions">' + (ex.tests
              ? '<button class="btn btn-ghost btn-sm" type="button" data-copy title="Copy file main.py: code của bạn + test case, dán vào IDE và chạy python main.py">Copy test (main.py)</button>'
              : "") +
            '<button class="btn btn-ghost btn-sm" type="button" data-reset>Khôi phục starter</button></span></div>' +
            '<textarea class="code-editor" spellcheck="false" aria-label="Code cho bài ' + (i + 1) + '"></textarea></div>') +
        '<div class="ex-foot">' +
        (manual ? "" : '<button class="btn btn-primary btn-sm" type="button" data-run>Chạy &amp; chấm điểm</button>') +
        '<label class="solved-flag"><input type="checkbox" data-solved ' + (solved ? "checked" : "") + "> Đã hoàn thành</label>" +
        "</div>" +
        '<div class="check-status" data-status></div>' +
        '<div class="check-output" data-output hidden></div>' +
        (ex.hint ? '<details class="hint"><summary>Gợi ý</summary><div class="hint-body">' + ex.hint + "</div></details>" : "") +
        (!manual && ex.solution
          ? '<details class="solution"><summary>Xem lời giải tham khảo</summary><pre>' + esc(ex.solution) + "</pre></details>"
          : "") +
        "</div>";

      host.appendChild(wrap);

      var status = wrap.querySelector("[data-status]");
      var output = wrap.querySelector("[data-output]");
      var solvedBox = wrap.querySelector("[data-solved]");
      var editor = wrap.querySelector(".code-editor");
      var runBtn = wrap.querySelector("[data-run]");
      var resetBtn = wrap.querySelector("[data-reset]");
      var copyBtn = wrap.querySelector("[data-copy]");
      var draftTimer = null;

      function setSolved(on) {
        opts.markSolved(ex.id, on);
        solvedBox.checked = on;
      }

      solvedBox.addEventListener("change", function () {
        opts.markSolved(ex.id, solvedBox.checked);
      });

      if (editor) {
        editor.value = saved != null ? saved : (ex.starter || "");
        editor.addEventListener("input", function () {
          clearTimeout(draftTimer);
          draftTimer = setTimeout(function () { setDraft(lecture.id, ex.id, editor.value); }, 500);
        });
        editor.addEventListener("keydown", function (e) {
          if (e.key !== "Tab") return;
          e.preventDefault();
          var s = editor.selectionStart, en = editor.selectionEnd;
          editor.value = editor.value.slice(0, s) + "    " + editor.value.slice(en);
          editor.selectionStart = editor.selectionEnd = s + 4;
          setDraft(lecture.id, ex.id, editor.value);
        });
      }

      if (copyBtn && editor) {
        copyBtn.addEventListener("click", function () {
          copyBtn.disabled = true;
          copyText(buildTestFile(editor.value, ex.tests)).then(
            function () {
              copyBtn.textContent = "Đã copy ✓";
              status.className = "check-status ok";
              status.textContent = "Đã copy file main.py — dán vào IDE và chạy python main.py để xem PASS/FAIL.";
            },
            function (err) {
              copyBtn.textContent = "Copy lỗi";
              status.className = "check-status err";
              status.textContent = (err && err.message ? err.message : "Không copy được.") +
                " Hãy chọn toàn bộ code trong khung rồi Ctrl+C.";
            }
          ).then(function () {
            setTimeout(function () {
              if (!document.body.contains(wrap)) return;
              copyBtn.textContent = "Copy test (main.py)";
              copyBtn.disabled = false;
            }, 1800);
          });
        });
      }

      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          if (!editor) return;
          var starter = ex.starter || "";
          if (editor.value !== starter && !window.confirm("Khôi phục code ban đầu? Code bạn đang viết cho bài này sẽ bị ghi đè.")) return;
          editor.value = starter;
          setDraft(lecture.id, ex.id, editor.value);
        });
      }

      if (runBtn) {
        runBtn.addEventListener("click", function () {
          if (!editor) return;
          var code = editor.value;
          setDraft(lecture.id, ex.id, code);
          status.className = "check-status";
          status.textContent = "Đang tải Python (lần đầu có thể mất vài giây)…";
          output.hidden = true;
          runBtn.disabled = true;
          runBtn.textContent = "Đang chạy…";

          runChecks(code, ex.tests || "")
            .then(function (res) {
              if (!document.body.contains(wrap)) return;
              output.hidden = false;
              if (res.ok) {
                var total = countCases(ex.tests || "");
                status.className = "check-status ok";
                status.textContent = "Đúng hết — " + total + "/" + total +
                  " test case đạt. Bài này đã được đánh dấu hoàn thành.";
                output.className = "check-output detail pass";
                output.innerHTML = passPanel(total, res.out);
                setSolved(true);
              } else {
                var fail = failResult(res, code, ex.tests || "");
                status.className = "check-status err";
                status.textContent = fail.status;
                output.className = "check-output detail fail";
                output.innerHTML = fail.html;
              }
            })
            .catch(function (err) {
              if (!document.body.contains(wrap)) return;
              status.className = "check-status err";
              status.textContent = "Không chạy được trình thông dịch.";
              output.hidden = false;
              output.className = "check-output fail";
              output.textContent = String(err && err.message ? err.message : err) +
                "\nBạn vẫn có thể xem lời giải và tự đánh dấu hoàn thành.";
            })
            .then(function () {
              if (!document.body.contains(wrap)) return;
              runBtn.disabled = false;
              runBtn.textContent = "Chạy & chấm điểm";
            });
        });
      }
    });
  }

  window.Practice = { mountList: mountList };
})();
