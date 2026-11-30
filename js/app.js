/* ============================================================
   OOP Lab — router, rendering, progress
   ============================================================ */
(function () {
  "use strict";

  var DATA = window.OOP_DATA;
  var LECTURES = DATA.lectures;
  var STORAGE_KEY = "oop-lab-v1";
  var KEY = function (a, b) { return a + "/" + b; };

  var KIND = {
    theory: "Lý thuyết",
    sim: "Mô phỏng",
    example: "Ví dụ",
    pitfall: "Phản ví dụ",
    insight: "Ghi chú"
  };

  var NOTE_TITLE = {
    key: "Điểm cốt lõi",
    warn: "Cẩn thận",
    bad: "Sai",
    info: "Ghi chú",
    good: "Nên nhớ"
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------------- store ---------------- */

  function blankStore() {
    return { v: 1, sections: {}, quizzes: {}, exercises: {}, exam: null, last: null };
  }

  var store = (function () {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return blankStore();
      var parsed = JSON.parse(raw);
      return Object.assign(blankStore(), parsed);
    } catch (e) {
      return blankStore();
    }
  })();

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (e) { /* private mode */ }
  }

  function lectureProgress(l) {
    var secTotal = l.sections.length || 1;
    var secDone = l.sections.filter(function (s) { return !!store.sections[KEY(l.id, s.id)]; }).length;
    var q = store.quizzes[l.id];
    var quizPct = q && q.total ? q.best / q.total : 0;
    var ex = l.exercises || [];
    var exDone = ex.filter(function (e) { return !!store.exercises[KEY(l.id, e.id)]; }).length;
    var hasEx = ex.length > 0;
    var pct = (secDone / secTotal) * (hasEx ? 0.5 : 0.65) + quizPct * 0.35 + (hasEx ? (exDone / ex.length) * 0.15 : 0);
    return {
      pct: Math.round(Math.min(1, pct) * 100),
      secDone: secDone, secTotal: l.sections.length,
      quizPct: quizPct, quiz: q || null,
      exDone: exDone, exTotal: ex.length
    };
  }

  function overall() {
    var sum = 0, quizzes = 0, quizTotal = 0, exDone = 0, exTotal = 0;
    LECTURES.forEach(function (l) {
      var p = lectureProgress(l);
      sum += p.pct;
      quizTotal += (l.quiz || []).length;
      if (p.quiz) quizzes += p.quiz.best;
      exDone += p.exDone; exTotal += p.exTotal;
    });
    return {
      pct: LECTURES.length ? Math.round(sum / LECTURES.length) : 0,
      quizzes: quizzes, quizTotal: quizTotal, exDone: exDone, exTotal: exTotal
    };
  }

  /* ---------------- shell ---------------- */

  function buildNav() {
    var nav = $("#nav-lectures");
    nav.innerHTML = LECTURES.map(function (l) {
      var p = lectureProgress(l);
      return '<a href="#/lecture/' + l.id + '" data-nav="' + l.id + '" class="' + (p.pct >= 60 ? "done" : "") + '">' +
        '<span class="n">' + l.num + '</span><span>' + esc(l.short || l.title) + '</span>' +
        '<span class="tick" aria-hidden="true"></span></a>';
    }).join("");

    $("#nav-extra").innerHTML =
      '<a href="#/exam" data-nav="exam"><span class="n">✳</span><span>Thi thử tổng hợp</span></a>' +
      '<a href="#/progress" data-nav="progress"><span class="n">◔</span><span>Tiến độ của tôi</span></a>';
  }

  function refreshNav() {
    LECTURES.forEach(function (l) {
      var a = $('[data-nav="' + l.id + '"]');
      if (a) a.classList.toggle("done", lectureProgress(l).pct >= 60);
    });
  }

  function setActiveNav(route) {
    $$("#sidebar .nav a").forEach(function (a) {
      var key = a.getAttribute("data-nav");
      var active = (route.view === "lecture" && key === route.id) || (route.view === "exam" && key === "exam") || (route.view === "progress" && key === "progress");
      a.classList.toggle("active", !!active);
    });
  }

  function setCrumbs(route) {
    var c = $("#crumbs");
    if (route.view === "lecture") {
      var l = byId(route.id);
      c.innerHTML = '<a href="#/">Tổng quan</a><span class="sep">/</span><a href="#/">Chương</a>' +
        '<span class="sep">/</span><span class="now">' + (l ? l.num + " · " + esc(l.title) : "Không tìm thấy") + "</span>";
    } else if (route.view === "exam") {
      c.innerHTML = '<a href="#/">Tổng quan</a><span class="sep">/</span><span class="now">Thi thử tổng hợp</span>';
    } else if (route.view === "progress") {
      c.innerHTML = '<a href="#/">Tổng quan</a><span class="sep">/</span><span class="now">Tiến độ của tôi</span>';
    } else {
      c.innerHTML = '<span class="now">Tổng quan khoá học</span>';
    }
  }

  function byId(id) {
    for (var i = 0; i < LECTURES.length; i++) if (LECTURES[i].id === id) return LECTURES[i];
    return null;
  }

  /* ---------------- shared renderers ---------------- */

  var diagramSeq = 0;

  function codeBlock(code, lang, caption) {
    return '<div class="code-block">' +
      '<div class="code-top"><span class="lang">' + esc(lang || "python") + "</span>" +
      (caption ? '<span class="cap">' + esc(caption) + "</span>" : "") +
      '<button class="copy-btn" type="button">Sao chép</button></div>' +
      "<pre><code>" + esc(code) + "</code></pre></div>";
  }

  function noteBlock(b) {
    var tone = b.tone || "info";
    return '<div class="note note-' + tone + '"><span class="nt">' + esc(b.title || NOTE_TITLE[tone] || "Ghi chú") + "</span>" +
      "<p>" + b.html + "</p></div>";
  }

  function renderBlock(b) {
    switch (b.t) {
      case "p": return "<p>" + b.html + "</p>";
      case "h": return "<h4>" + esc(b.text) + "</h4>";
      case "code": return codeBlock(b.code, b.lang, b.caption);
      case "note": return noteBlock(b);
      case "list":
        return "<" + (b.ordered ? "ol" : "ul") + ">" + b.items.map(function (i) { return "<li>" + i + "</li>"; }).join("") + "</" + (b.ordered ? "ol" : "ul") + ">";
      case "checklist":
        return '<ul class="checklist">' + b.items.map(function (i) { return "<li>" + i + "</li>"; }).join("") + "</ul>";
      case "table":
        return '<div class="table-wrap"><table class="data"><thead><tr>' +
          b.head.map(function (h) { return "<th>" + h + "</th>"; }).join("") +
          "</tr></thead><tbody>" + b.rows.map(function (r) {
            return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>";
          }).join("") + "</tbody></table>" +
          (b.caption ? '<div class="table-cap">' + b.caption + "</div>" : "") + "</div>";
      case "compare":
        return '<div class="compare">' +
          '<div class="compare-col bad"><div class="ch">' + esc(b.wrongTitle || "Phản ví dụ") + '</div>' +
          "<pre>" + esc(b.wrongCode) + "</pre>" + (b.wrongNote ? '<div class="cn">' + b.wrongNote + "</div>" : "") + "</div>" +
          '<div class="compare-col good"><div class="ch">' + esc(b.rightTitle || "Cách đúng") + '</div>' +
          "<pre>" + esc(b.rightCode) + "</pre>" + (b.rightNote ? '<div class="cn">' + b.rightNote + "</div>" : "") + "</div>" +
          "</div>";
      case "sim":
        return '<div data-sim="' + esc(b.id) + '"></div>';
      case "quote":
        return '<blockquote class="blockquote">' + b.text + (b.cite ? "<cite>" + esc(b.cite) + "</cite>" : "") + "</blockquote>";
      case "diagram": return renderDiagram(b.spec, b.caption);
      case "html": return b.html;
      default: return "";
    }
  }

  function renderDiagram(spec, caption) {
    var uid = "dg" + (++diagramSeq);
    var H = spec.height || 320;
    var W = spec.width || 680;
    var edges = (spec.edges || []).map(function (e) {
      var attrs = 'x1="' + e.x1 + '" y1="' + e.y1 + '" x2="' + e.x2 + '" y2="' + e.y2 + '"';
      var classes = "edge edge-" + e.type;
      var dash = e.type === "dep" || e.dashed ? ' stroke-dasharray="5 4"' : "";
      var start = e.type === "comp" ? ' marker-start="url(#' + uid + '-diamond)"'
        : e.type === "agg" ? ' marker-start="url(#' + uid + '-diamond-hollow)"' : "";
      var end = e.type === "inherit" ? ' marker-end="url(#' + uid + '-triangle)"'
        : (e.type === "dep" || e.arrow) ? ' marker-end="url(#' + uid + '-arrow)"' : "";
      var out = '<line class="' + classes + '" ' + attrs + dash + start + end + " />";
      if (e.label) {
        var mx = (e.x1 + e.x2) / 2, my = (e.y1 + e.y2) / 2;
        out += '<text x="' + (e.lx != null ? e.lx : mx) + '" y="' + (e.ly != null ? e.ly : my - 5) + '" text-anchor="middle">' + esc(e.label) + "</text>";
      }
      if (e.m1) out += '<text x="' + (e.x1 + (e.m1dx || 6)) + '" y="' + (e.y1 + (e.m1dy || -6)) + '">' + esc(e.m1) + "</text>";
      if (e.m2) out += '<text x="' + (e.x2 + (e.m2dx || 6)) + '" y="' + (e.y2 + (e.m2dy || -6)) + '">' + esc(e.m2) + "</text>";
      return out;
    }).join("");

    var boxes = (spec.boxes || []).map(function (x) {
      return '<div class="uml-box" style="left:' + x.x + "px;top:" + x.y + "px;width:" + (x.w || 150) + 'px">' +
        '<div class="un">' + esc(x.name) + "</div>" +
        (x.attrs ? "<ul>" + x.attrs.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "</ul>" : "") +
        (x.ops ? "<ul>" + x.ops.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "</ul>" : "") +
        "</div>";
    }).join("");

    return '<div class="diagram-wrap"><div class="diagram-scroll"><div class="diagram" style="width:' + W + "px;height:" + H + 'px">' +
      '<svg class="edges" viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '">' +
      "<defs>" +
      '<marker id="' + uid + '-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10" fill="none" stroke="currentColor" stroke-width="1.2"/></marker>' +
      '<marker id="' + uid + '-triangle" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="14" markerHeight="14" orient="auto-start-reverse"><path d="M1,1 L11,6 L1,11 z" fill="var(--bg)" stroke="currentColor" stroke-width="1.2"/></marker>' +
      '<marker id="' + uid + '-diamond" viewBox="0 0 14 12" refX="1" refY="6" markerWidth="14" markerHeight="12" orient="auto"><path d="M1,6 L7,1 L13,6 L7,11 z" fill="currentColor" stroke="currentColor"/></marker>' +
      '<marker id="' + uid + '-diamond-hollow" viewBox="0 0 14 12" refX="1" refY="6" markerWidth="14" markerHeight="12" orient="auto"><path d="M1,6 L7,1 L13,6 L7,11 z" fill="var(--bg)" stroke="currentColor"/></marker>' +
      "</defs>" + edges + "</svg>" + boxes + "</div></div>" +
      (caption ? '<div class="diagram-cap">' + caption + "</div>" : "") + "</div>";
  }

  /* ---------------- home ---------------- */

  function countSims() {
    var n = 0;
    LECTURES.forEach(function (l) {
      l.sections.forEach(function (s) {
        s.blocks.forEach(function (b) { if (b.t === "sim") n++; });
      });
    });
    return n;
  }

  function countQuestions() { return LECTURES.reduce(function (n, l) { return n + l.quiz.length; }, 0); }
  function countExercises() { return LECTURES.reduce(function (n, l) { return n + (l.exercises || []).length; }, 0); }

  function renderHome() {
    var stats = overall();
    var last = store.last ? byId(store.last) : null;
    var target = last || LECTURES[1] || LECTURES[0];
    var tp = target ? lectureProgress(target) : { pct: 0 };
    var continueLabel = store.last ? "Tiếp tục chương " + target.num : "Bắt đầu chương " + (target ? target.num : "01");

    var html =
      '<section class="hero">' +
      '<p class="overline">Ghi chú tương tác · Python 3.12+</p>' +
      '<h1 class="display">Học OOP bằng cách nhìn thấy nó chạy.</h1>' +
      '<p class="lede">Mỗi khái niệm trong 8 bài giảng được mổ ra theo cùng một nhịp: lý thuyết ngắn, mô phỏng để tự tay thay đổi trạng thái, ví dụ đúng, phản ví dụ, rồi bài tập có kiểm tra tự động ngay trong trình duyệt.</p>' +
      '<div class="hero-actions">' +
      '<a class="btn btn-primary" href="#/lecture/' + (target ? target.id : "01") + '">' + esc(continueLabel) + " →</a>" +
      '<a class="btn" href="#/exam">Thi thử 15 câu</a>' +
      '<a class="btn btn-ghost" href="#/progress">' + stats.pct + "% hoàn thành</a>" +
      "</div></section>" +

      '<div class="stats">' +
      '<div class="stat"><b>08</b><span>Chương lý thuyết</span></div>' +
      '<div class="stat"><b>' + countSims() + "</b><span>Mô phỏng tương tác</span></div>" +
      '<div class="stat"><b>' + countExercises() + "</b><span>Bài tập thực hành</span></div>" +
      '<div class="stat"><b>' + countQuestions() + "</b><span>Câu hỏi tự chấm</span></div>" +
      "</div>" +

      '<section class="home-section">' +
      '<div class="section-head"><h2>Đang ở đâu</h2><span class="aside">' + stats.pct + "% toàn khoá</span></div>" +
      '<a class="continue-card" href="#/lecture/' + (target ? target.id : "01") + '">' +
      "<div><div class=\"cc-meta\">" + (store.last ? "Học tiếp" : "Bắt đầu") + "</div>" +
      "<b>Chương " + (target ? target.num : "01") + " — " + esc(target ? target.title : "") + "</b>" +
      '<div class="cc-sub">' + tp.pct + "% chương · " + tp.secDone + "/" + tp.secTotal + " mục đã đọc</div></div>" +
      '<div style="min-width:190px"><div class="progress-track"><i style="width:' + tp.pct + '%"></i></div>' +
      '<div class="small muted" style="margin-top:7px">' + (stats.quizzes ? "Điểm quiz: " + stats.quizzes + "/" + stats.quizTotal : "Chưa làm bài kiểm tra nào") + "</div></div>" +
      "</a></section>" +

      '<section class="home-section">' +
      '<div class="section-head"><h2>Chương trình</h2><span class="aside">bám theo 8 slide bài giảng</span></div>' +
      '<div class="lecture-list">' + LECTURES.map(function (l) {
        var p = lectureProgress(l);
        return '<a class="lecture-row" href="#/lecture/' + l.id + '">' +
          '<span class="lnum">' + l.num + "</span>" +
          '<span><span class="lname">' + esc(l.title) + '</span><span class="len">' + esc(l.en) + "</span></span>" +
          '<span class="lmeta">' + p.secTotal + " mục · " + (l.exercises || []).length + " bài tập · " + l.quiz.length + " câu</span>" +
          '<span class="lprog"><span class="progress-track"><i style="width:' + p.pct + '%"></i></span><em>' + p.pct + "%</em></span>" +
          "</a>";
      }).join("") + "</div></section>" +

      '<section class="home-section">' +
      '<div class="section-head"><h2>Một vòng học</h2><span class="aside">khoảng 20–30 phút mỗi chương</span></div>' +
      '<div class="how-grid">' +
      '<div class="how-step"><span class="hn">01</span><b>Đọc ngắn</b><p>Một khái niệm, một đoạn giải thích, một bảng hoặc sơ đồ. Không lan man.</p></div>' +
      '<div class="how-step"><span class="hn">02</span><b>Chạm vào mô phỏng</b><p>Tự bấm, tự phá, xem Python sẽ làm gì với từng bước.</p></div>' +
      '<div class="how-step"><span class="hn">03</span><b>So đúng / sai</b><p>Phản ví dụ đặt cạnh cách viết đúng để thấy hệ quả, không chỉ nghe quy tắc.</p></div>' +
      '<div class="how-step"><span class="hn">04</span><b>Viết code</b><p>Bài tập có test chạy bằng Python thật (Pyodide) ngay trong trang.</p></div>' +
      '<div class="how-step"><span class="hn">05</span><b>Tự chấm</b><p>Quiz cuối chương, thi thử trộn câu, và tiến độ lưu lại trên máy bạn.</p></div>' +
      "</div></section>" +

      '<div class="home-note"><p><strong>Về nội dung.</strong> Toàn bộ thuật ngữ, ví dụ và bài tập bám theo 8 bài giảng gốc: PEP 8, hàm và type hints, lớp và đối tượng, UML, vòng đời đối tượng, đóng gói, special methods, kế thừa.</p>' +
      "<p>Bài tập chạy Python được tải Pyodide từ CDN ở lần chạy đầu tiên; nếu đang offline, bạn vẫn xem được lời giải và tự đánh dấu hoàn thành.</p></div>" +

      '<div class="footer-note"><span>' + esc(DATA.source) + "</span><span>Tiến độ chỉ lưu trong trình duyệt này.</span></div>";

    $("#view").className = "view view-home";
    $("#view").innerHTML = html;
  }

  /* ---------------- lecture ---------------- */

  function renderLecture(id) {
    var l = byId(id);
    if (!l) return renderNotFound();
    store.last = id;
    save();

    var p = lectureProgress(l);
    var simCount = 0;
    l.sections.forEach(function (s) { s.blocks.forEach(function (b) { if (b.t === "sim") simCount++; }); });

    var head =
      '<header class="lecture-head">' +
      '<p class="overline">Chương ' + l.num + " · " + esc(l.en) + "</p>" +
      '<h1 class="page-title">' + esc(l.title) + "</h1>" +
      '<p class="lede">' + l.blurb + "</p>" +
      '<div class="lecture-chips">' +
      '<span class="chip"><b>' + l.sections.length + "</b> mục</span>" +
      '<span class="chip"><b>' + simCount + "</b> mô phỏng</span>" +
      '<span class="chip"><b>' + (l.exercises || []).length + "</b> bài tập</span>" +
      '<span class="chip"><b>' + l.quiz.length + "</b> câu hỏi</span>" +
      "</div>" +
      '<div class="lecture-progress"><div class="progress-track"><i id="lec-bar" style="width:' + p.pct + '%"></i></div>' +
      '<span id="lec-pct">' + p.pct + "% · " + p.secDone + "/" + p.secTotal + " mục</span></div>" +
      '<ul class="goals">' + l.goals.map(function (g) { return "<li>" + g + "</li>"; }).join("") + "</ul>" +
      "</header>";

    var sections = l.sections.map(function (s) {
      var done = !!store.sections[KEY(l.id, s.id)];
      return '<section class="section" id="sec-' + s.id + '" data-sec="' + s.id + '">' +
        '<div class="section-head-row"><div>' +
        '<div class="kind kind-' + (s.kind || "theory") + '">' + (KIND[s.kind] || "Lý thuyết") + "</div>" +
        '<h3 class="stitle">' + s.title + "</h3></div>" +
        '<button type="button" class="read-check ' + (done ? "on" : "") + '" data-read="' + s.id + '" aria-pressed="' + done + '">' + (done ? "✓ Đã hiểu" : "Đã hiểu") + "</button>" +
        "</div>" +
        '<div class="prose">' + s.blocks.map(renderBlock).join("") + "</div>" +
        "</section>";
    }).join("");

    var practice = "";
    if ((l.exercises || []).length) {
      practice = '<section class="section" id="sec-practice" data-sec="practice">' +
        '<div class="section-head-row"><div>' +
        '<div class="kind kind-example">Thực hành</div>' +
        '<h3 class="stitle">Bài tập — viết và tự chấm</h3></div></div>' +
        '<div class="prose"><p>Mỗi bài có bộ test nhỏ. Bấm <strong>Chạy &amp; chấm điểm</strong> để thực thi code Python ngay trong trình duyệt; test không kiểm tra phong cách, nên hãy tự chạy thêm <code>ruff check</code> và <code>mypy --strict</code> ở máy như môn học yêu cầu.</p></div>' +
        '<div class="practice-block" id="practice-host"></div></section>';
    }

    var quiz = '<section class="section" id="sec-quiz" data-sec="quiz" style="border-bottom:0">' +
      '<div class="section-head-row"><div>' +
      '<div class="kind kind-theory">Tự chấm</div>' +
      '<h3 class="stitle">Kiểm tra cuối chương</h3></div></div>' +
      '<div id="quiz-host"></div></section>';

    var toc = '<aside class="toc"><div class="toc-title">Trong chương này</div>' +
      l.sections.map(function (s) { return '<a href="#sec-' + s.id + '" data-toc="' + s.id + '" class="' + (store.sections[KEY(l.id, s.id)] ? "done" : "") + '">' + stripTags(s.title) + "</a>"; }).join("") +
      ((l.exercises || []).length ? '<a href="#sec-practice" data-toc="practice">Bài tập thực hành</a>' : "") +
      '<a href="#sec-quiz" data-toc="quiz">Kiểm tra cuối chương</a>' +
      (nextId(l.id) !== l.id
        ? '<a href="#/lecture/' + nextId(l.id) + '" style="margin-top:14px;border-left-color:transparent;color:var(--accent)">Chương tiếp →</a>'
        : '<a href="#/exam" style="margin-top:14px;border-left-color:transparent;color:var(--accent)">Thi thử tổng hợp →</a>') +
      "</aside>";

    $("#view").className = "view";
    $("#view").innerHTML = '<article class="lecture">' + head +
      '<div class="lecture-layout"><div class="lecture-body">' + sections + practice + quiz + "</div>" + toc + "</div>" +
      "</article>";

    mountWidgets($("#view"));

    if (window.Practice && (l.exercises || []).length) {
      window.Practice.mountList($("#practice-host"), l, {
        isSolved: function (exId) { return !!store.exercises[KEY(l.id, exId)]; },
        markSolved: function (exId, on) {
          store.exercises[KEY(l.id, exId)] = on;
          save();
          refreshLectureProgress(l.id);
          refreshNav();
        }
      });
    }

    if (window.Quiz) {
      window.Quiz.mount($("#quiz-host"), l.quiz, {
        lectureId: l.id,
        refTitle: sectionTitle,
        best: store.quizzes[l.id] || null,
        onComplete: function (score, total) {
          var prev = store.quizzes[l.id];
          if (!prev || score / total >= prev.best / prev.total) {
            store.quizzes[l.id] = { best: score, total: total, attempts: (prev ? prev.attempts : 0) + 1 };
          } else {
            prev.attempts = (prev.attempts || 0) + 1;
          }
          save();
          refreshLectureProgress(l.id);
          refreshNav();
        }
      });
    }

    observeReading(l);
    observeToc();
  }

  function stripTags(s) { return String(s).replace(/<[^>]+>/g, ""); }

  function nextId(id) {
    var i = LECTURES.findIndex(function (l) { return l.id === id; });
    return LECTURES[Math.min(LECTURES.length - 1, i + 1)].id;
  }

  /* Nhảy tới một mục lý thuyết, kể cả khi mục đó ở chương khác. */
  var pendingSection = null;

  function sectionTitle(lecId, secId) {
    var l = byId(lecId);
    if (!l) return "";
    var s = l.sections.find(function (x) { return x.id === secId; });
    return s ? stripTags(s.title) : "";
  }

  function scrollToSection(secId) {
    var el = document.getElementById("sec-" + secId);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    el.classList.add("flash");
    setTimeout(function () { el.classList.remove("flash"); }, 1500);
  }

  function gotoSection(lecId, secId) {
    var route = parseHash();
    if (route.view === "lecture" && route.id === lecId) { scrollToSection(secId); return; }
    pendingSection = { lec: lecId, sec: secId };
    location.hash = "#/lecture/" + lecId;
  }

  function refreshLectureProgress(lecId) {
    var l = byId(lecId);
    if (!l) return;
    var p = lectureProgress(l);
    var bar = $("#lec-bar"), txt = $("#lec-pct");
    if (bar) bar.style.width = p.pct + "%";
    if (txt) txt.textContent = p.pct + "% · " + p.secDone + "/" + p.secTotal + " mục";
  }

  var readObserver = null, readTimers = {}, tocObserver = null;

  function clearObservers() {
    if (readObserver) { readObserver.disconnect(); readObserver = null; }
    if (tocObserver) { tocObserver.disconnect(); tocObserver = null; }
    Object.keys(readTimers).forEach(function (k) { clearTimeout(readTimers[k]); });
    readTimers = {};
  }

  function observeReading(l) {
    clearObservers();
    var sections = $$(".section[data-sec]");
    readObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var id = en.target.getAttribute("data-sec");
        if (!id || id === "quiz" || id === "practice") return;
        var visibleEnough = en.isIntersecting && (en.intersectionRatio >= 0.35 || en.intersectionRect.height >= window.innerHeight * 0.45);
        if (visibleEnough) {
          if (!store.sections[KEY(l.id, id)] && !readTimers[id]) {
            readTimers[id] = setTimeout(function () {
              store.sections[KEY(l.id, id)] = true;
              save();
              updateReadUI(id);
              refreshLectureProgress(l.id);
              refreshNav();
            }, 9000);
          }
        } else if (readTimers[id]) {
          clearTimeout(readTimers[id]);
          delete readTimers[id];
        }
      });
    }, { threshold: [0, 0.15, 0.35] });
    sections.forEach(function (s) { readObserver.observe(s); });
  }

  function observeToc() {
    var links = $$(".toc a[data-toc]");
    if (!links.length) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("data-toc")] = a; });
    tocObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.getAttribute("data-sec");
        Object.keys(map).forEach(function (k) { map[k].classList.remove("active"); });
        if (map[id]) map[id].classList.add("active");
      });
    }, { rootMargin: "-90px 0px -65% 0px", threshold: 0 });
    $$(".section[data-sec]").forEach(function (s) { tocObserver.observe(s); });
  }

  function updateReadUI(id) {
    var btn = $('[data-read="' + id + '"]');
    if (btn) {
      btn.classList.add("on");
      btn.setAttribute("aria-pressed", "true");
      btn.textContent = "✓ Đã hiểu";
    }
    var toc = $('[data-toc="' + id + '"]');
    if (toc) toc.classList.add("done");
  }

  /* ---------------- exam ---------------- */

  function renderExam() {
    var pool = [];
    LECTURES.forEach(function (l) {
      l.quiz.forEach(function (q) { pool.push(Object.assign({}, q, { _src: l.id })); });
    });
    var picked = shuffle(pool).slice(0, 15);
    var best = store.exam;

    $("#view").className = "view";
    $("#view").innerHTML =
      '<article class="lecture">' +
      '<header class="lecture-head">' +
      '<p class="overline">Ôn tập · trộn 8 chương</p>' +
      '<h1 class="page-title">Thi thử tổng hợp</h1>' +
      '<p class="lede">15 câu ngẫu nhiên từ toàn khoá. Không có áp lực thời gian; mục tiêu là tìm ra lỗ hổng trước khi vào phòng thi.</p>' +
      '<div class="lecture-chips"><span class="chip"><b>15</b> câu</span><span class="chip"><b>' + pool.length + "</b> câu trong ngân hàng</span>" +
      (best ? '<span class="chip">Tốt nhất: <b>' + best.best + "/" + best.total + "</b></span>" : "") +
      '<button class="btn btn-sm" type="button" id="exam-refresh" style="margin-left:auto">Đổi 15 câu khác</button></div>' +
      "</header>" +
      '<div id="exam-host"></div>' +
      '<div class="footer-note"><span>Đáp án và giải thích hiện sau khi nộp bài.</span><a href="#/progress">Xem tiến độ</a></div>' +
      "</article>";

    var refreshBtn = $("#exam-refresh");
    if (refreshBtn) refreshBtn.addEventListener("click", function () {
      renderExam();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    if (window.Quiz) {
      window.Quiz.mount($("#exam-host"), picked, {
        exam: true,
        refTitle: sectionTitle,
        best: best,
        onRetry: function () {
          renderExam();
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
        onComplete: function (score, total) {
          var prev = store.exam;
          if (!prev || score / total >= prev.best / prev.total) {
            store.exam = { best: score, total: total, attempts: (prev ? prev.attempts : 0) + 1 };
          } else {
            prev.attempts = (prev.attempts || 0) + 1;
          }
          save();
        }
      });
    }
  }

  function shuffle(a) {
    var arr = a.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  /* ---------------- progress page ---------------- */

  function renderProgress() {
    var s = overall();
    var rows = LECTURES.map(function (l) {
      var p = lectureProgress(l);
      return '<div class="mastery-row">' +
        '<span class="n">' + l.num + "</span>" +
        "<span>" + esc(l.title) + "</span>" +
        '<span class="hm"><span class="progress-track"><i style="width:' + p.pct + '%"></i></span></span>' +
        '<span class="pct">' + p.secDone + "/" + p.secTotal + " mục</span>" +
        '<span class="pct">' + (p.quiz ? p.quiz.best + "/" + p.quiz.total : "—") + "</span>" +
        '<span class="pct">' + (p.exTotal ? p.exDone + "/" + p.exTotal : "—") + "</span>" +
        "</div>";
    }).join("");

    $("#view").className = "view";
    $("#view").innerHTML =
      '<article class="lecture">' +
      '<header class="lecture-head">' +
      '<p class="overline">Dữ liệu lưu trên máy bạn</p>' +
      '<h1 class="page-title">Tiến độ của tôi</h1>' +
      '<p class="lede">Đọc mục, làm quiz và giải bài tập đều được tính. Mục chỉ được đánh dấu đã đọc khi bạn bấm “Đã hiểu” hoặc giữ nó trong tầm mắt khoảng 9 giây.</p>' +
      '<div class="lecture-chips"><span class="chip">Toàn khoá <b>' + s.pct + "%</b></span>" +
      '<span class="chip">Quiz <b>' + s.quizzes + "/" + s.quizTotal + "</b></span>" +
      '<span class="chip">Bài tập <b>' + s.exDone + "/" + s.exTotal + "</b></span>" +
      (store.exam ? '<span class="chip">Thi thử tốt nhất <b>' + store.exam.best + "/" + store.exam.total + "</b></span>" : "") +
      "</div></header>" +
      '<div class="mastery-table">' +
      '<div class="mastery-row head"><span></span><span>Chương</span><span class="hm">Tiến độ</span><span class="pct">Đã đọc</span><span class="pct">Quiz</span><span class="pct">Bài tập</span></div>' +
      rows + "</div>" +
      '<div class="btn-row" style="margin-top:22px"><a class="btn" href="#/">Về tổng quan</a><button class="btn" id="reset-btn">Xoá tiến độ</button></div>' +
      "</article>";

    var rb = $("#reset-btn");
    if (rb) rb.addEventListener("click", function () {
      if (!window.confirm("Xoá toàn bộ tiến độ đã lưu trên trình duyệt này?")) return;
      store = blankStore();
      save();
      buildNav();
      renderProgress();
    });
  }

  function renderNotFound() {
    $("#view").className = "view";
    $("#view").innerHTML = '<div class="empty-state"><p>Không tìm thấy chương này.</p><a class="btn" href="#/">Về tổng quan</a></div>';
  }

  /* ---------------- widgets & events ---------------- */

  function mountWidgets(root) {
    $$("[data-sim]", root).forEach(function (el) {
      var id = el.getAttribute("data-sim");
      if (window.SIMS && window.SIMS[id]) {
        try { window.SIMS[id](el); }
        catch (err) {
          el.innerHTML = '<div class="sim"><div class="sim-body"><p class="muted">Không tải được mô phỏng này.</p></div></div>';
          if (window.console) console.error("Sim " + id, err);
        }
      }
    });
  }

  document.addEventListener("click", function (e) {
    var copy = e.target.closest(".copy-btn");
    if (copy) {
      var pre = copy.closest(".code-block").querySelector("pre");
      var text = pre.innerText;
      var done = function () { copy.textContent = "Đã chép"; setTimeout(function () { copy.textContent = "Sao chép"; }, 1400); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done);
      else done();
      return;
    }

    var read = e.target.closest("[data-read]");
    if (read) {
      var route = parseHash();
      if (route.view !== "lecture") return;
      var l = byId(route.id);
      var id = read.getAttribute("data-read");
      var isOn = !store.sections[KEY(l.id, id)];
      store.sections[KEY(l.id, id)] = isOn;
      save();
      read.classList.toggle("on", isOn);
      read.setAttribute("aria-pressed", String(isOn));
      read.textContent = isOn ? "✓ Đã hiểu" : "Đã hiểu";
      var toc = $('[data-toc="' + id + '"]');
      if (toc) toc.classList.toggle("done", isOn);
      refreshLectureProgress(l.id);
      refreshNav();
      return;
    }

    var tocLink = e.target.closest(".toc a[href^='#sec-']");
    if (tocLink) {
      var target = document.getElementById(tocLink.getAttribute("href").slice(1));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: "smooth", block: "start" }); }
    }
  });

  /* ---------------- routing ---------------- */

  function parseHash() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    var parts = h.split("/").filter(Boolean);
    if (parts[0] === "lecture" && parts[1]) return { view: "lecture", id: parts[1] };
    if (parts[0] === "exam") return { view: "exam" };
    if (parts[0] === "progress") return { view: "progress" };
    return { view: "home" };
  }

  var currentRoute = null;

  function render() {
    var route = parseHash();
    if (currentRoute && currentRoute.view === route.view && currentRoute.id === route.id) return;
    currentRoute = route;

    clearObservers();
    closeSidebar();
    document.title = "OOP Lab";

    if (route.view === "lecture") {
      renderLecture(route.id);
      var l = byId(route.id);
      if (l) document.title = l.num + " · " + l.title + " — OOP Lab";
    } else if (route.view === "exam") {
      renderExam();
      document.title = "Thi thử tổng hợp — OOP Lab";
    } else if (route.view === "progress") {
      renderProgress();
      document.title = "Tiến độ — OOP Lab";
    } else {
      renderHome();
    }

    setCrumbs(route);
    setActiveNav(route);
    window.scrollTo({ top: 0, behavior: "instant" });
    $("#view").focus({ preventScroll: true });

    if (pendingSection && route.view === "lecture" && route.id === pendingSection.lec) {
      var jump = pendingSection;
      pendingSection = null;
      scrollToSection(jump.sec);
    } else if (pendingSection && route.view !== "lecture") {
      pendingSection = null;
    }
  }

  function openSidebar() { $("#sidebar").classList.add("open"); $("#overlay").classList.add("show"); }
  function closeSidebar() { $("#sidebar").classList.remove("open"); $("#overlay").classList.remove("show"); }

  $("#menu-btn").addEventListener("click", function () {
    if ($("#sidebar").classList.contains("open")) closeSidebar(); else openSidebar();
  });
  $("#overlay").addEventListener("click", closeSidebar);
  $$("#sidebar .nav a").forEach(function (a) { a.addEventListener("click", closeSidebar); });

  /* theme */

  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem("oop-lab-theme", t); } catch (e) { /* ignore */ }
  }

  var savedTheme = null;
  try { savedTheme = localStorage.getItem("oop-lab-theme"); } catch (e) { savedTheme = null; }
  if (!savedTheme) savedTheme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  applyTheme(savedTheme);

  $("#theme-btn").addEventListener("click", function () {
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  /* public hooks used by quiz.js / practice.js */

  window.OOP_APP = {
    getQuizBest: function (id) { return store.quizzes[id] || null; },
    recordQuiz: function (id, score, total) {
      var prev = store.quizzes[id];
      if (!prev || score / total >= prev.best / prev.total) {
        store.quizzes[id] = { best: score, total: total, attempts: (prev ? prev.attempts : 0) + 1 };
      } else {
        prev.attempts = (prev.attempts || 0) + 1;
      }
      save();
      refreshLectureProgress(id);
      refreshNav();
    },
    recordExam: function (score, total) {
      var prev = store.exam;
      if (!prev || score / total >= prev.best / prev.total) store.exam = { best: score, total: total, attempts: (prev ? prev.attempts : 0) + 1 };
      else prev.attempts = (prev.attempts || 0) + 1;
      save();
    },
    getExam: function () { return store.exam; },
    isExerciseSolved: function (l, e) { return !!store.exercises[KEY(l, e)]; },
    markExercise: function (l, e, on) { store.exercises[KEY(l, e)] = on; save(); refreshNav(); },
    gotoSection: gotoSection,
    lectureProgress: lectureProgress
  };

  buildNav();
  window.addEventListener("hashchange", render);
  render();
})();
