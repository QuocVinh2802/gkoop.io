/* ============================================================
   Mô phỏng tương tác — mỗi hàm mount vào một [data-sim]
   ============================================================ */
(function () {
  "use strict";

  var SIMS = {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function shell(el, title, desc, body) {
    el.innerHTML =
      '<div class="sim">' +
      '<div class="sim-head"><span class="dot"></span>' + esc(title) + "</div>" +
      '<div class="sim-body"><p class="sim-desc">' + desc + "</p>" +
      body +
      '<div class="sim-log" aria-live="polite"></div>' +
      '<div class="sim-read"></div>' +
      "</div></div>";
    return {
      body: $(".sim-body", el),
      log: $(".sim-log", el),
      read: $(".sim-read", el)
    };
  }

  function addLog(logEl, html, cls) {
    var d = document.createElement("div");
    if (cls) d.className = cls;
    d.innerHTML = html;
    logEl.appendChild(d);
    logEl.scrollTop = logEl.scrollHeight;
  }

  function clearLog(logEl) { logEl.innerHTML = ""; }

  function on(el, act, fn) {
    $$('[data-act="' + act + '"]', el).forEach(function (b) { b.addEventListener("click", fn); });
  }

  function segmented(items, current, actPrefix) {
    return '<div class="seg">' + items.map(function (it) {
      return '<button type="button" data-act="' + actPrefix + it.k + '" class="' + (it.k === current ? "on" : "") + '">' + it.label + "</button>";
    }).join("") + "</div>";
  }

  /* ------------------------------------------------------------
     01 — Binding tham số
     ------------------------------------------------------------ */
  SIMS["args"] = function (el) {
    var presets = [
      {
        k: "pos",
        call: 'make_report("Week 1", "OOP intro", "Python for OOP")',
        rows: [
          ["title", '"Week 1"', "positional"],
          ["lines", '("OOP intro", "Python for OOP")', "*lines — tuple"],
          ["sep", '"−"', "mặc định"],
          ["width", "30", "mặc định"]
        ],
        note: "Hai chuỗi sau <code>title</code> lần lượt rơi vào <code>*lines</code>, nên <code>lines</code> là một tuple hai phần tử."
      },
      {
        k: "kw",
        call: 'todo = ["Lab 1", "Quiz"]\nmake_report("TODO", *todo, sep="*", width=16)',
        rows: [
          ["title", '"TODO"', "positional"],
          ["lines", '("Lab 1", "Quiz")', "*todo giải nén tại chỗ gọi"],
          ["sep", '"*"', "keyword"],
          ["width", "16", "keyword"]
        ],
        note: "Dấu <code>*</code> ở lời gọi giải nén list thành các positional argument; <code>sep</code> và <code>width</code> là keyword-only vì đứng sau <code>*lines</code>."
      },
      {
        k: "empty",
        call: 'make_report("Empty", width=12)',
        rows: [
          ["title", '"Empty"', "positional"],
          ["lines", "()", "tuple rỗng"],
          ["sep", '"−"', "mặc định"],
          ["width", "12", "keyword"]
        ],
        note: "Bỏ trống <code>*lines</code> hoàn toàn hợp lệ: nó chỉ là tuple rỗng. Keyword giúp bỏ qua <code>sep</code> mà vẫn đổi được <code>width</code>."
      },
      {
        k: "err1",
        call: 'make_report("X", "y", sep="*", 16)',
        rows: [],
        error: "SyntaxError: positional argument follows keyword argument",
        note: "Không thể đặt positional sau keyword. Muốn đổi width thì viết <code>width=16</code>."
      },
      {
        k: "err2",
        call: 'make_report(sep="*")',
        rows: [],
        error: "TypeError: make_report() missing 1 required positional argument: 'title'",
        note: "<code>title</code> không có giá trị mặc định nên buộc phải được truyền."
      }
    ];

    function view(k) {
      var p = presets.filter(function (x) { return x.k === k; })[0];
      var stage;
      if (p.error) {
        stage = '<div class="sim-stage" style="grid-template-columns:1fr">' +
          '<div class="sim-panel"><div class="ph">Lời gọi</div><pre class="code-mini">' + esc(p.call) + "</pre>" +
          '<div class="state-line" style="color:var(--bad)">' + esc(p.error) + "</div></div></div>";
      } else {
        stage = '<div class="sim-stage">' +
          '<div class="sim-panel"><div class="ph">Lời gọi</div><pre class="code-mini">' + esc(p.call) + "</pre></div>" +
          '<div class="sim-panel"><div class="ph">Tham số nhận được</div><table class="dict-table">' +
          p.rows.map(function (r) { return "<tr><td class=\"k\">" + esc(r[0]) + "</td><td>" + esc(r[1]) + '</td><td style="color:var(--faint)">' + esc(r[2]) + "</td></tr>"; }).join("") +
          "</table></div></div>";
      }
      $("#args-stage", el).innerHTML = stage;
      $("#args-note", el).innerHTML = p.note;
    }

    el.innerHTML =
      '<div class="sim">' +
      '<div class="sim-head"><span class="dot"></span>Mô phỏng · tham số được gán như thế nào</div>' +
      '<div class="sim-body">' +
      '<p class="sim-desc">Chọn một lời gọi. Bảng bên phải là những gì hàm thực sự nhận — không phải những gì bạn “có ý” truyền.</p>' +
      '<div class="sim-controls">' +
      presets.map(function (p, i) {
        var labels = { pos: "3 positional", kw: "*todo + keyword", empty: "chỉ title + width", err1: "positional sau keyword", err2: "thiếu title" };
        return '<button type="button" data-preset="' + p.k + '" class="' + (i === 0 ? "on" : "") + '">' + labels[p.k] + "</button>";
      }).join("") +
      "</div>" +
      '<div id="args-stage"></div>' +
      '<div class="note note-info" style="margin-bottom:0"><span class="nt">Vì sao</span><p id="args-note"></p></div>' +
      "</div></div>";

    $$("[data-preset]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        $$("[data-preset]", el).forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        view(b.getAttribute("data-preset"));
      });
    });
    view("pos");
  };

  /* ------------------------------------------------------------
     02 — self và lời gọi phương thức
     ------------------------------------------------------------ */
  SIMS["self"] = function (el) {
    var ui = shell(el, "Mô phỏng · self là gì",
      "<code>an.add_score(8)</code> trông như một lời gọi một tham số, nhưng thực chất Python truyền hai: chính đối tượng <code>an</code> và <code>8</code>.",
      '<div class="sim-controls">' +
      '<button type="button" data-act="method">an.add_score(8)</button>' +
      '<button type="button" data-act="class">Student.add_score(an, 8)</button>' +
      '<button type="button" data-act="missing">Student.add_score(8)</button>' +
      '<button type="button" data-act="reset">↺ reset</button>' +
      "</div>" +
      '<div class="sim-stage">' +
      '<div class="sim-panel"><div class="ph">Đối tượng an</div><div id="self-obj"></div></div>' +
      '<div class="sim-panel"><div class="ph">Tham số của add_score</div><div id="self-params"></div></div>' +
      "</div>");

    var scores = [];

    function draw(boundObj, score, err) {
      $("#self-obj", el).innerHTML =
        '<div class="obj ' + (boundObj ? "hot" : "") + '"><span class="oid">Student</span><span class="oname">an</span>' +
        "<span>sid = \"23120001\"</span><span>scores = [" + scores.join(", ") + "]</span></div>";
      if (err) {
        $("#self-params", el).innerHTML = '<div class="arrow-line" style="color:var(--bad)">self = ∅</div><div class="state-line">' + esc(err) + "</div>";
      } else if (!boundObj) {
        $("#self-params", el).innerHTML =
          '<div class="arrow-line">self = ?</div>' +
          '<div class="arrow-line">score = ?</div>' +
          '<div class="state-line">bên trong: (chưa gọi)</div>';
      } else {
        $("#self-params", el).innerHTML =
          '<div class="arrow-line">self = ' + (boundObj === "an" ? "an" : "∅") + "</div>" +
          '<div class="arrow-line">score = ' + score + "</div>" +
          '<div class="state-line">bên trong: <b>self.scores.append(score)</b></div>';
      }
    }

    draw(null, null, "");
    ui.read.innerHTML = "Bấm một lời gọi phía trên để xem Python gắn <code>self</code> như thế nào.";

    on(el, "method", function () {
      if (scores.length >= 6) return addLog(ui.log, "Danh sách đã đủ 6 phần tử để quan sát — bấm reset nếu muốn thử lại.", "dim");
      scores.push(8);
      draw("an", 8, "");
      addLog(ui.log, '<span class="cmd">an.add_score(8)</span> → Python gọi <b>Student.add_score(an, 8)</b>', "ok");
      ui.read.innerHTML = "Python tự động lấy đối tượng <code>an</code> trước dấu chấm và truyền làm tham số đầu tiên <code>self</code>.";
    });
    on(el, "class", function () {
      if (scores.length >= 6) return addLog(ui.log, "Danh sách đã đủ 6 phần tử để quan sát — bấm reset nếu muốn thử lại.", "dim");
      scores.push(8);
      draw("an", 8, "");
      addLog(ui.log, '<span class="cmd">Student.add_score(an, 8)</span> → cùng một phương thức, gọi tường minh', "ok");
      ui.read.innerHTML = "Gọi trực tiếp qua class <code>Student</code> và truyền <code>an</code> tường minh cho kết quả giống hệt <code>an.add_score(8)</code>.";
    });
    on(el, "missing", function () {
      draw(null, null, "TypeError: add_score() missing 1 required positional argument: 'score'");
      addLog(ui.log, "Thiếu đối tượng: self nhận 8, còn score bị thiếu.", "err");
      ui.read.innerHTML = "Khi gọi qua class mà quên truyền <code>an</code>, số <code>8</code> rơi vào vị trí <code>self</code> và tham số <code>score</code> bị bỏ trống.";
    });
    on(el, "reset", function () {
      scores = []; clearLog(ui.log); draw(null, null, "");
      ui.read.innerHTML = "Bấm một lời gọi phía trên để xem Python gắn <code>self</code> như thế nào.";
    });
  };

  /* ------------------------------------------------------------
     03 — Tên và tham chiếu
     ------------------------------------------------------------ */
  SIMS["refs"] = function (el) {
    var objSeq = 1, objects = [], names = { a: null, b: null };

    function newObj(values, label) {
      var o = { id: "list#" + objSeq++, values: values.slice(), label: label || "list" };
      objects.push(o);
      return o;
    }

    function reset() {
      objSeq = 1; objects = []; names = { a: null, b: null };
      names.a = newObj([1, 2]);
      draw(); clearLog(ui.log);
      setRead("Hai tên <b>a</b> và <b>b</b> có thể trỏ vào cùng một object, hoặc vào hai object khác nhau. Hãy bấm thử.");
    }

    var ui = shell(el, "Mô phỏng · gán tên không sao chép dữ liệu",
      "<code>b = a</code> chỉ gắn thêm một tên vào object cũ. Muốn tạo list mới thì phải tạo thật: <code>b = b + [3]</code>.",
      '<div class="sim-controls">' +
      '<button type="button" data-act="alias">b = a</button>' +
      '<button type="button" data-act="append">b.append(3)</button>' +
      '<button type="button" data-act="plus">b = b + [3]</button>' +
      '<button type="button" data-act="iadd">b += [3]</button>' +
      '<button type="button" data-act="reset">↺ reset</button>' +
      "</div>" +
      '<div class="sim-stage">' +
      '<div class="sim-panel"><div class="ph">Tên (namespace)</div><div id="refs-names"></div></div>' +
      '<div class="sim-panel"><div class="ph">Object trong bộ nhớ</div><div id="refs-objs"></div></div>' +
      "</div>");

    function objOf(name) { return names[name]; }

    function draw() {
      $("#refs-names", el).innerHTML = Object.keys(names).map(function (k) {
        var o = names[k];
        return '<span class="name-chip ' + (o ? "hot" : "") + '">' + k + ' <span style="color:var(--faint)">→</span> ' + (o ? o.id : "None") + "</span>";
      }).join("");
      $("#refs-objs", el).innerHTML = objects.map(function (o) {
        var refs = Object.keys(names).filter(function (k) { return names[k] === o; });
        var alive = refs.length > 0;
        return '<div class="obj ' + (alive ? "" : "dead") + '"><span class="oid">' + o.id + (alive ? " · " + refs.join(", ") : " · không còn ai trỏ") + "</span>" +
          '<span class="oname">[' + o.values.join(", ") + "]</span></div>";
      }).join("");
    }

    function setRead(html) { ui.read.innerHTML = html; }

    on(el, "alias", function () {
      names.b = names.a;
      draw();
      addLog(ui.log, '<span class="cmd">b = a</span> → b trỏ cùng object ' + names.a.id + ", không sao chép", "ok");
      setRead("Bây giờ <b>a</b> và <b>b</b> là hai tên của <b>một</b> object. Thay đổi qua tên nào cũng nhìn thấy qua tên kia.");
    });

    on(el, "append", function () {
      if (!names.b) return addLog(ui.log, "b đang là None — hãy gán b = a trước.", "err");
      if (names.b.values.length >= 6) return addLog(ui.log, "List đã dài, thôi thêm nữa cho dễ nhìn.", "dim");
      names.b.values.push(3);
      draw();
      addLog(ui.log, '<span class="cmd">b.append(3)</span> → sửa <b>tại chỗ</b> object ' + names.b.id, "ok");
      setRead("Vì <b>b</b> và <b>a</b> đang trỏ cùng một list, <code>a</code> cũng thấy số 3 vừa thêm.");
    });

    on(el, "plus", function () {
      if (!names.b) return addLog(ui.log, "b đang là None.", "err");
      var old = names.b;
      names.b = newObj(old.values.concat([3]));
      draw();
      addLog(ui.log, '<span class="cmd">b = b + [3]</span> → tạo object mới ' + names.b.id + "; a vẫn ở " + old.id, "ok");
      setRead("<b>b</b> bị gán lại sang một list mới. <b>a</b> vẫn trỏ list cũ nên không đổi.");
    });

    on(el, "iadd", function () {
      if (!names.b) return addLog(ui.log, "b đang là None.", "err");
      names.b.values.push(3);
      draw();
      addLog(ui.log, '<span class="cmd">b += [3]</span> → với list, += là sửa tại chỗ: vẫn ' + names.b.id, "ok");
      setRead("Khác với <code>b = b + [3]</code>: <code>+=</code> gọi <code>__iadd__</code> và sửa chính list, nên <b>a</b> cũng đổi.");
    });

    on(el, "reset", reset);
    reset();
  };

  /* ------------------------------------------------------------
     04 — Attribute lookup
     ------------------------------------------------------------ */
  SIMS["attr"] = function (el) {
    var ui = shell(el, "Mô phỏng · tra cứu thuộc tính",
      "Đọc <code>a.school</code> sẽ đi từ object → class → base class. Nhưng <b>gán</b> <code>a.school = ...</code> luôn tạo một thuộc tính trên chính object đó.",
      '<div class="sim-controls">' +
      '<button type="button" data-act="read_school">a.school</button>' +
      '<button type="button" data-act="set_school">a.school = "VNU"</button>' +
      '<button type="button" data-act="read_sid">a.sid</button>' +
      '<button type="button" data-act="read_count">a.count += 1</button>' +
      '<button type="button" data-act="read_class">Student.school</button>' +
      '<button type="button" data-act="reset">↺ reset</button>' +
      "</div>" +
      '<div class="sim-stage">' +
      '<div class="sim-panel"><div class="ph">a.__dict__ (instance)</div><div id="attr-inst"></div></div>' +
      '<div class="sim-panel"><div class="ph">Student.__dict__ (class)</div><div id="attr-class"></div></div>' +
      "</div>");

    var shadowSchool = false, shadowCount = false;

    function instanceRows() {
      var rows = [["sid", '"23120001"'], ["name", '"An"'], ["scores", "[]"]];
      if (shadowSchool) rows.push(["school", '"VNU"  ← mới']);
      if (shadowCount) rows.push(["count", "3  ← mới"]);
      return rows;
    }

    function draw() {
      $("#attr-inst", el).innerHTML = '<table class="dict-table">' + instanceRows().map(function (r) {
        return '<tr><td class="k">' + r[0] + "</td><td>" + esc(r[1]) + "</td></tr>";
      }).join("") + "</table>";
      $("#attr-class", el).innerHTML =
        '<table class="dict-table">' +
        '<tr><td class="k">school</td><td>"HCMUS"</td></tr>' +
        '<tr><td class="k">count</td><td>2</td></tr>' +
        '<tr><td class="k">__init__</td><td>function</td></tr>' +
        '<tr><td class="k">add_score</td><td>function</td></tr>' +
        "</table>";
    }

    function path(html) { ui.read.innerHTML = html; }

    draw();
    path("Bấm một biểu thức để xem Python tìm tên ở đâu trước.");

    on(el, "read_school", function () {
      if (shadowSchool) {
        addLog(ui.log, '<span class="cmd">a.school</span> → tìm trong a.__dict__: <b>"VNU"</b> ✓ (dừng, không lên class)', "ok");
        path("Instance đã <b>che khuất</b> class attribute. Từ giờ <code>a.school</code> là <code>\"VNU\"</code> còn <code>Student.school</code> vẫn là <code>\"HCMUS\"</code>.");
      } else {
        addLog(ui.log, '<span class="cmd">a.school</span> → a.__dict__: không có → Student.__dict__: <b>"HCMUS"</b> ✓', "ok");
        path("Không thấy trên object, Python tìm tiếp trên class. Đây là lý do mọi object cùng class chia sẻ class attribute.");
      }
      $("#attr-inst", el).querySelectorAll("tr").forEach(function (tr) {
        if (tr.textContent.indexOf("school") >= 0) tr.classList.add("hot");
      });
    });

    on(el, "set_school", function () {
      if (!shadowSchool) {
        shadowSchool = true;
        draw();
        addLog(ui.log, '<span class="cmd">a.school = "VNU"</span> → tạo thuộc tính riêng trong a.__dict__ (Student.school vẫn là "HCMUS")', "ok");
      } else {
        addLog(ui.log, '<span class="cmd">a.school = "VNU"</span> → cập nhật a.__dict__["school"] = "VNU"', "dim");
      }
      path("Gán qua instance luôn ghi vào <code>a.__dict__</code>. Từ giờ đọc <code>a.school</code> sẽ thấy <code>\"VNU\"</code> vì Python dừng ở instance trước khi lên class.");
      $("#attr-inst", el).querySelectorAll("tr").forEach(function (tr) {
        if (tr.textContent.indexOf("school") >= 0) tr.classList.add("hot");
      });
    });

    on(el, "read_sid", function () {
      addLog(ui.log, '<span class="cmd">a.sid</span> → a.__dict__: <b>"23120001"</b> ✓', "ok");
      path("Thuộc tính instance được tạo trong <code>__init__</code> bằng <code>self.sid = ...</code>, nên tìm thấy ngay trên object.");
      $("#attr-inst", el).querySelectorAll("tr").forEach(function (tr) {
        if (tr.textContent.indexOf("sid") >= 0) tr.classList.add("hot");
      });
    });

    on(el, "read_count", function () {
      if (!shadowCount) {
        shadowCount = true;
        draw();
        addLog(ui.log, '<span class="cmd">a.count += 1</span> → đọc Student.count = 2, cộng 1 = 3, rồi <b>gán</b> vào a.__dict__["count"]', "err");
        addLog(ui.log, "Student.count vẫn là 2: bạn vừa tạo một biến riêng trên instance, không tăng biến đếm chung.", "dim");
        path("Đây là bug kinh điển: <code>a.count += 1</code> không cập nhật class attribute mà tạo một instance attribute che nó. Muốn tăng biến đếm chung phải viết <code>Student.count += 1</code> (hoặc trong <code>__init__</code>).");
      } else {
        addLog(ui.log, "a.count bây giờ là 3, Student.count vẫn 2. Hai biến khác nhau trùng tên.", "err");
        path("Mỗi object có bản sao riêng; đừng dùng <code>self</code> để cập nhật dữ liệu của cả class.");
      }
      $("#attr-inst", el).querySelectorAll("tr").forEach(function (tr) {
        if (tr.textContent.indexOf("count") >= 0) tr.classList.add("hot");
      });
    });

    on(el, "read_class", function () {
      addLog(ui.log, '<span class="cmd">Student.school</span> → <b>"HCMUS"</b> (luôn đọc trên class)', "ok");
      path("Truy cập qua class bỏ qua hoàn toàn instance. Dùng cách này khi nói về dữ liệu chung của cả lớp.");
    });

    on(el, "reset", function () {
      shadowSchool = false; shadowCount = false; draw(); clearLog(ui.log);
      path("Đã reset. Thử bấm <code>a.school = \"VNU\"</code> rồi đọc lại <code>a.school</code> và <code>Student.school</code> để thấy class attribute bị che.");
    });
  };

  /* ------------------------------------------------------------
     05 — Mutable default argument
     ------------------------------------------------------------ */
  SIMS["defaults"] = function (el) {
    var mode = "buggy", seq = 1;
    var carts = { an: null, binh: null };
    var shared = { id: "list#D", values: [] };

    function reset() {
      carts = { an: null, binh: null };
      shared = { id: "list#D", values: [] };
      seq = 1;
      render();
      clearLog(ui.log);
      setRead(mode === "buggy"
        ? "Danh sách mặc định <code>[]</code> được tạo <b>một lần</b> khi câu lệnh <code>def</code> chạy, không phải mỗi lần gọi."
        : "Mỗi lần gọi, <code>items=None</code> rồi mới tạo list mới bên trong — không có gì để chia sẻ.");
    }

    var ui = shell(el, "Mô phỏng · bẫy mutable default argument",
      "Cùng một thao tác, hai kết quả. Đổi giữa hai phiên bản để thấy chiếc list “dính” vào nhau.",
      '<div class="sim-controls" id="def-mode">' +
      '<button type="button" data-mode="buggy" class="on">items=[]</button>' +
      '<button type="button" data-mode="fixed">items=None</button>' +
      "</div>" +
      '<div class="sim-controls">' +
      '<button type="button" data-act="new_an">Course("OOP")</button>' +
      '<button type="button" data-act="new_binh">Course("DSA")</button>' +
      '<button type="button" data-act="add">a.students.append("An")</button>' +
      '<button type="button" data-act="reset">↺ reset</button>' +
      "</div>" +
      '<div class="sim-stage">' +
      '<div class="sim-panel"><div class="ph">Các object Course</div><div id="def-carts"></div></div>' +
      '<div class="sim-panel"><div class="ph">List mặc định</div><div id="def-shared"></div></div>' +
      "</div>");

    function setRead(html) { ui.read.innerHTML = html; }

    function cartCard(label, name) {
      var c = carts[label];
      if (!c) return '<div class="obj dead"><span class="oname">' + name + "</span><span>chưa tạo</span></div>";
      return '<div class="obj"><span class="oid">' + name + " · students → " + c.listId + "</span>" +
        '<span class="oname">["' + c.items.join('", "') + '"]</span></div>';
    }

    function render() {
      $("#def-carts", el).innerHTML = cartCard("an", "a") + cartCard("binh", "b");
      if (mode === "buggy") {
        $("#def-shared", el).innerHTML = '<div class="obj ' + (carts.an || carts.binh ? "hot" : "") + '"><span class="oid">' + shared.id + " · mặc định của hàm</span>" +
          '<span class="oname">[' + shared.values.map(function (v) { return '"' + v + '"'; }).join(", ") + "]</span></div>" +
          '<div class="state-line">a.students <b>is</b> b.students: ' + (carts.an && carts.binh && carts.an.listId === carts.binh.listId ? "True" : "—") + "</div>";
      } else {
        $("#def-shared", el).innerHTML = '<div class="state-line" style="border-top:0;margin-top:0">Không có list mặc định dùng chung.<br>Mỗi Course nhận một list riêng do <code>list(students)</code> tạo ra.</div>';
      }
    }

    on(el, "new_an", function () {
      if (carts.an) return addLog(ui.log, "a đã tồn tại.", "dim");
      if (mode === "buggy") carts.an = { items: shared.values, listId: shared.id };
      else carts.an = { items: [], listId: "list#" + (++seq) };
      render();
      addLog(ui.log, '<span class="cmd">a = Course("OOP")</span> → students trỏ ' + carts.an.listId, "ok");
    });

    on(el, "new_binh", function () {
      if (carts.binh) return addLog(ui.log, "b đã tồn tại.", "dim");
      if (mode === "buggy") carts.binh = { items: shared.values, listId: shared.id };
      else carts.binh = { items: [], listId: "list#" + (++seq) };
      render();
      addLog(ui.log, '<span class="cmd">b = Course("DSA")</span> → students trỏ ' + carts.binh.listId, "ok");
    });

    on(el, "add", function () {
      if (!carts.an) return addLog(ui.log, "Chưa có a — tạo Course trước.", "err");
      carts.an.items.push("An");
      render();
      if (mode === "buggy") {
        addLog(ui.log, "a.students.append('An') → " + shared.id + " thay đổi", "err");
        if (carts.binh) addLog(ui.log, "…nên b.students cũng có 'An' dù chưa ai thêm vào b.", "err");
        setRead("Đây là lý do <b>không bao giờ</b> dùng <code>[]</code> hay <code>{}</code> làm giá trị mặc định. Object mặc định sống cùng hàm.");
      } else {
        addLog(ui.log, "Chỉ list của a thay đổi; b vẫn rỗng.", "ok");
        setRead("Với <code>None</code>, mỗi lần khởi tạo tạo một list mới. Nếu muốn sở hữu dữ liệu, hãy copy thêm: <code>self.students = list(students)</code>.");
      }
    });

    on(el, "reset", reset);
    $$("#def-mode [data-mode]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        mode = b.getAttribute("data-mode");
        $$("#def-mode [data-mode]", el).forEach(function (x) { x.classList.toggle("on", x === b); });
        reset();
      });
    });
    reset();
  };

  /* ------------------------------------------------------------
     06 — Shallow vs deep copy
     ------------------------------------------------------------ */
  SIMS["copy"] = function (el) {
    var ui = shell(el, "Mô phỏng · copy nông và copy sâu",
      "Một <code>Matrix</code> giữ list các hàng, mỗi hàng lại là một list. Copy nông chỉ tạo vỏ ngoài; copy sâu đi xuống tận các hàng.",
      '<div class="sim-controls">' +
      '<button type="button" data-act="shallow">s = copy.copy(m)</button>' +
      '<button type="button" data-act="deep">d = copy.deepcopy(m)</button>' +
      '<button type="button" data-act="mutate">s.set(0, 0, 9)</button>' +
      '<button type="button" data-act="mutate_m">m.set(1, 1, 7)</button>' +
      '<button type="button" data-act="reset">↺ reset</button>' +
      "</div>" +
      '<div class="sim-stage">' +
      '<div class="sim-panel"><div class="ph">m (gốc)</div><div id="copy-m"></div></div>' +
      '<div class="sim-panel"><div class="ph">s / d</div><div id="copy-sd"></div></div>' +
      "</div>");

    var m, s, d, nextId;

    function setRead(html) { ui.read.innerHTML = html; }

    function reset() {
      m = { rows: [[1, 2], [3, 4]], rowsId: "rows#1", ids: ["row#1", "row#2"] };
      s = null; d = null; nextId = 2;
      draw(); clearLog(ui.log);
      setRead("Bấm <b>copy nông</b> rồi sửa một ô của <b>s</b>: vì <code>s._rows is m._rows</code>, thay đổi sẽ chạm cả <b>m</b>.");
    }

    function matrix(mat, label) {
      if (!mat) return '<div class="obj dead"><span class="oname">' + label + "</span><span>chưa tạo</span></div>";
      return '<div class="obj ' + (mat === s || mat === m ? "hot" : "") + '"><span class="oid">' + label + " · " + mat.rowsId + "</span>" +
        mat.rows.map(function (r, i) { return '<span class="oname">[' + r.join(", ") + '] <span style="color:var(--faint)">' + mat.ids[i] + "</span></span>"; }).join("") +
        "</div>";
    }

    function draw() {
      $("#copy-m", el).innerHTML = matrix(m, "m");
      $("#copy-sd", el).innerHTML = matrix(s, "s") + matrix(d, "d") +
        '<div class="state-line">s._rows is m._rows: <b>' + (s ? (s.rows === m.rows) : "—") + "</b><br>" +
        "d._rows is m._rows: <b>" + (d ? (d.rows === m.rows) : "—") + "</b></div>";
    }

    on(el, "shallow", function () {
      s = { rows: m.rows, rowsId: m.rowsId, ids: m.ids.slice() };
      draw();
      addLog(ui.log, "copy.copy(m): tạo Matrix mới nhưng <b>dùng lại</b> " + m.rowsId, "ok");
      setRead("<code>s</code> là object mới, nhưng <code>s._rows</code> và <code>m._rows</code> là <b>một</b> list. Sửa phần tử bên trong sẽ thấy ở cả hai.");
    });

    on(el, "deep", function () {
      d = { rows: m.rows.map(function (r) { return r.slice(); }), rowsId: "rows#" + (++nextId), ids: [] };
      d.ids = d.rows.map(function () { return "row#" + (++nextId); });
      draw();
      addLog(ui.log, "copy.deepcopy(m): tạo cả rows mới và từng row mới", "ok");
      setRead("<code>d</code> sở hữu toàn bộ cấu trúc riêng. Sửa <b>m</b> hay <b>d</b> đều không ảnh hưởng nhau.");
    });

    on(el, "mutate", function () {
      if (!s) return addLog(ui.log, "Chưa có s — hãy copy nông trước.", "err");
      s.rows[0][0] = 9;
      draw();
      addLog(ui.log, "s.set(0, 0, 9) → m[0][0] = " + m.rows[0][0] + " (vì dùng chung list hàng)", "err");
      if (d) addLog(ui.log, "d[0][0] vẫn là " + d.rows[0][0], "dim");
      setRead("Đây là hệ quả trực tiếp: copy nông không bảo vệ dữ liệu lồng nhau. Muốn cắt đứt liên hệ, dùng <code>deepcopy</code> hoặc tự copy từng hàng trong <code>__init__</code>.");
    });

    on(el, "mutate_m", function () {
      m.rows[1][1] = 7;
      draw();
      addLog(ui.log, "m.set(1, 1, 7) → m[1][1] = 7", "ok");
      if (s) addLog(ui.log, "s cũng thấy 7 vì dùng chung " + m.rowsId, "err");
      if (d) addLog(ui.log, "d vẫn giữ 4", "ok");
    });

    on(el, "reset", reset);
    reset();
  };

  /* ------------------------------------------------------------
     07 — Ownership: composition vs aggregation
     ------------------------------------------------------------ */
  SIMS["own"] = function (el) {
    var scenario = "comp";

    var ui = shell(el, "Mô phỏng · ai sở hữu phần nào",
      "Xoá tên cuối cùng trỏ tới một object thì object chết. Composition và aggregation khác nhau ở chỗ <b>còn ai giữ tham chiếu</b> sau khi xoá cái toàn thể.",
      '<div class="seg" id="own-tabs">' +
      '<button type="button" data-sc="comp" class="on">Composition</button>' +
      '<button type="button" data-sc="agg">Aggregation</button>' +
      "</div>" +
      '<div class="sim-controls">' +
      '<button type="button" data-act="del1">del cái toàn thể</button>' +
      '<button type="button" data-act="del2">del tên ngoài</button>' +
      '<button type="button" data-act="reset">↺ reset</button>' +
      "</div>" +
      '<div class="sim-stage">' +
      '<div class="sim-panel"><div class="ph">Object còn sống</div><div id="own-objs"></div></div>' +
      '<div class="sim-panel"><div class="ph">Tham chiếu</div><div id="own-refs"></div></div>' +
      "</div>");

    var st = {};

    function reset() {
      st = {
        comp: { poly: true, point1: true, point2: true, point3: true, deleted: false },
        agg: { dept: true, dept2: true, teacherName: true, teacher: true }
      };
      draw(); clearLog(ui.log);
      setRead(scenario === "comp"
        ? "Polygon tự tạo 3 Point bên trong và không chia sẻ. Xoá polygon là xoá luôn các point."
        : "Department chỉ giữ tham chiếu tới Teacher được truyền vào. Xoá một department, teacher vẫn còn vì department kia và tên ngoài vẫn trỏ tới.");
    }

    function objCard(dead, name, sub) {
      return '<div class="obj ' + (dead ? "dead" : "") + '"><span class="oname">' + name + "</span><span>" + sub + "</span>" +
        (dead ? '<span class="obj-dead-tag">đã được giải phóng</span>' : "") + "</div>";
    }

    function aggRefsCount() {
      var a = st.agg;
      return (a.dept ? 1 : 0) + (a.dept2 ? 1 : 0) + (a.teacherName ? 1 : 0);
    }

    function draw() {
      if (scenario === "comp") {
        var c = st.comp;
        $("#own-objs", el).innerHTML =
          objCard(!c.poly, "poly : Polygon", "3 điểm") +
          objCard(!c.point1, "Point(0, 0)", "thuộc poly") +
          objCard(!c.point2, "Point(3, 0)", "thuộc poly") +
          objCard(!c.point3, "Point(0, 4)", "thuộc poly");
        $("#own-refs", el).innerHTML =
          '<div class="arrow-line">poly._pts → Point#1, Point#2, Point#3</div>' +
          '<div class="arrow-line">không tên nào khác trỏ tới Point</div>' +
          '<div class="state-line">' + (c.poly ? "Mỗi Point có refcount = 1 (chỉ từ poly)" : "del poly → refcount các Point về 0") + "</div>";
      } else {
        var a = st.agg;
        var refs = aggRefsCount();
        a.teacher = refs > 0;
        $("#own-objs", el).innerHTML =
          objCard(!a.dept, "se : Department", "1 teacher") +
          objCard(!a.dept2, "ai : Department", "1 teacher") +
          objCard(!a.teacher, "hoang : Teacher", "được chia sẻ");
        $("#own-refs", el).innerHTML =
          '<div class="arrow-line"' + (a.dept ? "" : ' style="opacity:0.45;text-decoration:line-through"') + ">se.teachers → hoang</div>" +
          '<div class="arrow-line"' + (a.dept2 ? "" : ' style="opacity:0.45;text-decoration:line-through"') + ">ai.teachers → hoang</div>" +
          '<div class="arrow-line"' + (a.teacherName ? "" : ' style="opacity:0.45;text-decoration:line-through"') + ">tên ngoài hoang → cùng object</div>" +
          '<div class="state-line">refcount(hoang) = <b>' + refs + "</b>" + (refs > 0 ? " → Teacher còn sống" : " → Teacher bị giải phóng") + "</div>";
      }
    }

    function setRead(h) { ui.read.innerHTML = h; }

    on(el, "del1", function () {
      if (scenario === "comp") {
        if (!st.comp.poly) return addLog(ui.log, "poly đã bị xoá rồi.", "dim");
        st.comp.poly = false; st.comp.point1 = false; st.comp.point2 = false; st.comp.point3 = false;
        draw();
        addLog(ui.log, '<span class="cmd">del poly</span> → 3 Point mất tham chiếu cuối → bị giải phóng', "err");
        setRead("Các Point không còn ai trỏ tới, nên biến mất cùng polygon. Đây là dấu hiệu của <b>composition</b>: cái toàn thể sở hữu phần.");
      } else {
        if (st.agg.dept) {
          st.agg.dept = false;
          var r1 = aggRefsCount();
          draw();
          addLog(ui.log, '<span class="cmd">del se</span> → Department se biến mất; hoang còn ' + r1 + " tham chiếu", r1 > 0 ? "ok" : "err");
          setRead(r1 > 0
            ? "<code>se</code> đã bị xoá, nhưng Teacher vẫn còn " + r1 + " tham chiếu nên vẫn sống. Bấm <code>del cái toàn thể</code> lần nữa để xoá <code>ai</code>."
            : "Tham chiếu cuối cùng vừa mất — Teacher bị giải phóng.");
        } else if (st.agg.dept2) {
          st.agg.dept2 = false;
          var r2 = aggRefsCount();
          draw();
          addLog(ui.log, '<span class="cmd">del ai</span> → Department ai biến mất; hoang còn ' + r2 + " tham chiếu", r2 > 0 ? "ok" : "err");
          setRead(r2 > 0
            ? "Cả hai department đều đã bị xoá, nhưng tên ngoài <code>hoang</code> vẫn còn trỏ tới Teacher (refcount = 1)."
            : "Cả hai department và tên ngoài đều đã xoá → refcount về 0, Teacher bị giải phóng.");
        } else {
          addLog(ui.log, "Cả se và ai đều đã bị xoá.", "dim");
        }
      }
    });

    on(el, "del2", function () {
      if (scenario === "comp") {
        addLog(ui.log, "Trong composition không có tên ngoài nào trỏ tới Point — đó chính là điểm mấu chốt.", "dim");
        setRead("Polygon giữ <b>tham chiếu duy nhất</b> tới các Point. Muốn chia sẻ thì phải thiết kế khác (aggregation).");
      } else {
        if (!st.agg.teacherName) return addLog(ui.log, "Tên ngoài hoang đã bị xoá rồi.", "dim");
        st.agg.teacherName = false;
        var r = aggRefsCount();
        draw();
        addLog(ui.log, '<span class="cmd">del hoang</span> → xoá tên ngoài; hoang còn ' + r + " tham chiếu", r > 0 ? "ok" : "err");
        setRead(r > 0
          ? "Tên ngoài <code>hoang</code> đã xoá, nhưng Teacher vẫn còn " + r + " tham chiếu từ department nên chưa chết."
          : "Không còn ai giữ tham chiếu tới Teacher → refcount về 0, object bị giải phóng.");
      }
    });

    on(el, "reset", reset);
    $$("#own-tabs [data-sc]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        scenario = b.getAttribute("data-sc");
        $$("#own-tabs [data-sc]", el).forEach(function (x) { x.classList.toggle("on", x === b); });
        reset();
      });
    });
    reset();
  };

  /* ------------------------------------------------------------
     08 — Chọn quan hệ UML
     ------------------------------------------------------------ */
  SIMS["uml"] = function (el) {
    var pairs = [
      { k: "car", a: "Car", b: "Engine", correct: "comp", why: "Car tự tạo Engine trong __init__, engine không tồn tại độc lập với xe.", code: "class Car:\n    def __init__(self):\n        self.engine = Engine()" },
      { k: "dept", a: "Department", b: "Teacher", correct: "agg", why: "Teacher được tạo bên ngoài, có thể thuộc nhiều department.", code: "class Department:\n    def add(self, t: Teacher) -> None:\n        self.teachers.append(t)" },
      { k: "course", a: "Student", b: "Course", correct: "assoc", why: "Liên kết lâu dài: student lưu danh sách course; không ai “sở hữu” ai.", code: "class Student:\n    def enroll(self, c: Course) -> None:\n        self.courses.append(c)" },
      { k: "print", a: "ReportPrinter", b: "Student", correct: "dep", why: "Student chỉ xuất hiện trong tham số/giá trị trả về, không lưu thành thuộc tính.", code: "class ReportPrinter:\n    def line(self, s: Student) -> str:\n        return s.name" },
      { k: "mgr", a: "Manager", b: "Employee", correct: "inherit", why: "Manager là một Employee: dùng được ở mọi nơi cần Employee.", code: "class Manager(Employee):\n    ..." },
      { k: "order", a: "Order", b: "OrderLine", correct: "comp", why: "Order tạo OrderLine bên trong; line không thuộc order khác.", code: "class Order:\n    def add_line(self, ...):\n        self._lines.append(OrderLine(...))" },
      { k: "play", a: "Playlist", b: "Song", correct: "agg", why: "Cùng một Song có thể nằm trong nhiều playlist; playlist chỉ giữ tham chiếu.", code: "class Playlist:\n    def add(self, s: Song) -> None:\n        self.songs.append(s)" }
    ];
    var options = [
      ["dep", "Dependency"], ["assoc", "Association"], ["agg", "Aggregation"], ["comp", "Composition"], ["inherit", "Inheritance"]
    ];
    var current = pairs[0], answers = {}, score = 0;

    var ui = shell(el, "Mô phỏng · chọn đúng quan hệ",
      "Với mỗi cặp lớp, hỏi theo thứ tự: IS-A? chỉ dùng trong method? sở hữu riêng? có phần chia sẻ? giữ liên kết lâu dài?",
      '<div class="sim-controls" id="uml-pairs">' +
      pairs.map(function (p, i) {
        return '<button type="button" data-pair="' + p.k + '" class="' + (i === 0 ? "on" : "") + '">' + p.a + " – " + p.b + "</button>";
      }).join("") +
      "</div>" +
      '<div class="sim-panel" style="margin-bottom:10px"><div class="ph" id="uml-q"></div>' +
      '<div class="sim-controls" id="uml-opts" style="margin:10px 0 0">' +
      options.map(function (o) { return '<button type="button" data-opt="' + o[0] + '">' + o[1] + "</button>"; }).join("") +
      "</div></div>" +
      '<div id="uml-feedback"></div>');

    function norm(n) { return n; }

    function renderQ() {
      $("#uml-q", el).textContent = "Quan hệ giữa " + current.a + " và " + current.b + "?";
      $$("#uml-opts button", el).forEach(function (b) { b.classList.remove("on"); b.disabled = false; });
      var prev = answers[current.k];
      $("#uml-feedback", el).innerHTML = prev
        ? '<div class="note ' + (prev.ok ? "note-key" : "note-bad") + '" style="margin-bottom:0"><span class="nt">' + (prev.ok ? "Đúng" : "Chưa đúng") + "</span><p>" +
        esc(current.why) + "</p><pre class=\"code-mini\">" + esc(current.code) + "</pre></div>"
        : '<div class="sim-read" style="margin-top:0">Chọn một quan hệ. Điểm: <b>' + score + "/" + pairs.length + "</b></div>";
      if (prev) {
        $$("#uml-opts button", el).forEach(function (b) {
          b.disabled = true;
          if (b.getAttribute("data-opt") === current.correct) b.classList.add("on");
        });
      }
    }

    $$("#uml-pairs [data-pair]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        current = pairs.filter(function (p) { return p.k === b.getAttribute("data-pair"); })[0];
        $$("#uml-pairs [data-pair]", el).forEach(function (x) { x.classList.toggle("on", x === b); });
        renderQ();
      });
    });

    $$("#uml-opts [data-opt]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        if (answers[current.k]) return;
        var pick = b.getAttribute("data-opt");
        var ok = pick === current.correct;
        answers[current.k] = { ok: ok, pick: pick };
        if (ok) score++;
        addLog(ui.log, '<span class="cmd">' + current.a + " – " + current.b + "</span> → " + (ok ? "đúng" : "sai") +
          (ok ? "" : " (đáp án: " + options.filter(function (o) { return o[0] === current.correct; })[0][1] + ")"), ok ? "ok" : "err");
        renderQ();
      });
    });

    renderQ();
  };

  /* ------------------------------------------------------------
     09 — Property getter / setter
     ------------------------------------------------------------ */
  SIMS["property"] = function (el) {
    var ui = shell(el, "Mô phỏng · @property chạy khi nào",
      "Không có phép thuật: đọc <code>s.gpa</code> gọi getter; gán <code>s.gpa = ...</code> gọi setter. Chỉ setter mới có quyền kiểm tra invariant.",
      '<div class="field-row">' +
      '<label for="prop-val">giá trị</label><input class="input" id="prop-val" type="text" value="9.5">' +
      '<button class="btn btn-sm" type="button" data-act="get">đọc s.gpa</button>' +
      '<button class="btn btn-sm" type="button" data-act="set">gán s.gpa = …</button>' +
      '<button class="btn btn-sm" type="button" data-act="label">đọc s.rank</button>' +
      '<button class="btn btn-sm" type="button" data-act="attr">s.__dict__</button>' +
      "</div>" +
      '<div class="prop-flow" id="prop-flow">' +
      '<span class="pf" data-pf="getter">getter</span><span class="arr">→</span>' +
      '<span class="pf" data-pf="setter">setter</span><span class="arr">→</span>' +
      '<span class="pf" data-pf="validate">kiểm tra 0..10</span><span class="arr">→</span>' +
      '<span class="pf" data-pf="store">_gpa</span>' +
      "</div>" +
      '<div class="state-line" id="prop-state"></div>');

    var gpa = 8.5;

    function flow(active, bad) {
      $$("#prop-flow .pf", el).forEach(function (x) {
        x.classList.remove("on", "bad");
        if (active.indexOf(x.getAttribute("data-pf")) >= 0) x.classList.add(bad ? "bad" : "on");
      });
    }

    function state() {
      $("#prop-state", el).innerHTML = "s.__dict__ = <b>{'_gpa': " + gpa + "}</b> · s.gpa = <b>" + gpa + "</b> · s.rank = <b>" + rankOf(gpa) + "</b>";
    }

    function rankOf(v) {
      if (v >= 8.5) return '"Excellent"';
      if (v >= 7) return '"Good"';
      if (v >= 5) return '"Average"';
      return '"Weak"';
    }

    state();

    on(el, "get", function () {
      flow(["getter", "store"]);
      addLog(ui.log, '<span class="cmd">s.gpa</span> → gọi <b>@property gpa</b> → trả về _gpa = ' + gpa, "ok");
      ui.read.innerHTML = "Client không thấy dấu ngoặc; với họ <code>gpa</code> trông như một attribute bình thường. Bên trong vẫn là một method.";
    });

    on(el, "set", function () {
      var raw = $("#prop-val", el).value.trim().replace(",", ".");
      var v = Number(raw);
      if (!raw || Number.isNaN(v)) {
        addLog(ui.log, "Giá trị không phải số: " + esc(raw), "err");
        return;
      }
      if (v < 0 || v > 10) {
        flow(["setter", "validate"], true);
        addLog(ui.log, '<span class="cmd">s.gpa = ' + v + "</span> → setter → <b>ValueError: gpa out of range</b>", "err");
        ui.read.innerHTML = "Setter từ chối trước khi ghi, nên <code>_gpa</code> vẫn là <b>" + gpa + "</b>. Invariant được bảo vệ tại một chỗ duy nhất.";
        return;
      }
      gpa = Math.round(v * 100) / 100;
      flow(["setter", "validate", "store"]);
      addLog(ui.log, '<span class="cmd">s.gpa = ' + v + "</span> → setter kiểm tra hợp lệ → ghi _gpa = " + gpa, "ok");
      state();
      ui.read.innerHTML = "Gán vào property luôn đi qua setter. Vì <code>__init__</code> cũng gán <code>self.gpa</code>, object mới cũng được kiểm tra ngay từ đầu.";
    });

    on(el, "label", function () {
      flow(["getter"]);
      addLog(ui.log, '<span class="cmd">s.rank</span> → property tính từ _gpa, không lưu thêm gì: ' + rankOf(gpa), "ok");
      ui.read.innerHTML = "Computed property luôn nhất quán vì không có bản sao dữ liệu thứ hai. Nhưng nó nên rẻ — client kỳ vọng đọc attribute là nhanh.";
    });

    on(el, "attr", function () {
      addLog(ui.log, "s.__dict__ = {'_gpa': " + gpa + "} — không có 'gpa', vì gpa là descriptor trên class", "dim");
      ui.read.innerHTML = "Property nằm trên <b>class</b>, dữ liệu thật nằm trên <b>instance</b> dưới tên <code>_gpa</code>. Nếu setter ghi <code>self.gpa</code>, nó sẽ gọi lại chính nó → <code>RecursionError</code>.";
    });
  };

  /* ------------------------------------------------------------
     10 — Name mangling
     ------------------------------------------------------------ */
  SIMS["mangling"] = function (el) {
    var ui = shell(el, "Mô phỏng · __name bị đổi tên",
      "<code>self.__pin</code> trong class <code>Account</code> được đổi thành <code>self._Account__pin</code>. Đây là tránh trùng tên, không phải bảo mật.",
      '<div class="sim-controls">' +
      '<button type="button" data-act="dict">a.__dict__</button>' +
      '<button type="button" data-act="plain">a.__pin</button>' +
      '<button type="button" data-act="mangled">a._Account__pin</button>' +
      '<button type="button" data-act="fake">a.__pin = "0000"</button>' +
      '<button type="button" data-act="check">a.check("0000")</button>' +
      '<button type="button" data-act="reset">↺ reset</button>' +
      "</div>" +
      '<pre class="code-mini">class Account:\n    def __init__(self, pin: str) -> None:\n        self.__pin = pin\n        self._owner = "An"\n\n    def check(self, pin: str) -> bool:\n        return pin == self.__pin</pre>');

    var fake = false;

    on(el, "dict", function () {
      addLog(ui.log, "a.__dict__ = {'_Account__pin': '1234', '_owner': 'An'}" + (fake ? " + {'__pin': '0000'}" : ""), "dim");
      ui.read.innerHTML = "Tên <code>__pin</code> biến mất khỏi namespace instance. Chỉ còn tên đã bị “mangle”.";
    });

    on(el, "plain", function () {
      if (!fake) {
        addLog(ui.log, '<span class="cmd">a.__pin</span> → <b>AttributeError</b>: \'Account\' object has no attribute \'__pin\'', "err");
        ui.read.innerHTML = "Từ ngoài class, <code>a.__pin</code> không tồn tại — vì thực thể được lưu dưới tên khác. Nhưng đây <b>không</b> phải private thật.";
      } else {
        addLog(ui.log, '<span class="cmd">a.__pin</span> → "0000" (thuộc tính mới, không phải _Account__pin)', "err");
        ui.read.innerHTML = "Gán <code>a.__pin = ...</code> từ ngoài class tạo một attribute <b>mới</b> tên <code>__pin</code> (không bị mangle vì ngoài class body). PIN thật vẫn là 1234.";
      }
    });

    on(el, "mangled", function () {
      addLog(ui.log, '<span class="cmd">a._Account__pin</span> → "1234"', "ok");
      ui.read.innerHTML = "Tên mangle vẫn truy cập được. Đừng xem <code>__</code> là bảo mật; nó chỉ tránh subclass vô tình ghi đè attribute của class cha.";
    });

    on(el, "fake", function () {
      fake = true;
      addLog(ui.log, '<span class="cmd">a.__pin = "0000"</span> → thêm {"__pin": "0000"} vào a.__dict__; _Account__pin không đổi', "err");
      ui.read.innerHTML = "Đây là lý do nên dùng <code>_pin</code> và một phương thức kiểm tra, thay vì tin vào dấu gạch dưới.";
    });

    on(el, "check", function () {
      addLog(ui.log, '<span class="cmd">a.check("0000")</span> → so với a.__pin bên trong class = _Account__pin = "1234" → <b>False</b>', "err");
      ui.read.innerHTML = "Phương thức bên trong class luôn đọc PIN thật. Kẻ gọi từ ngoài chỉ tạo thêm dữ liệu rác, không sửa được trạng thái.";
    });

    on(el, "reset", function () {
      fake = false; clearLog(ui.log);
      ui.read.innerHTML = "Bắt đầu lại: <code>a = Account(\"1234\")</code>. Thử lần lượt từng nút.";
    });
  };

  /* ------------------------------------------------------------
     11 — __eq__ và __hash__
     ------------------------------------------------------------ */
  SIMS["eqhash"] = function (el) {
    var ui = shell(el, "Mô phỏng · bằng nhau và băm",
      "Set/dict tìm theo hash trước, rồi xác nhận bằng ==. Nếu hai object bằng nhau nhưng hash khác nhau, cấu trúc dữ liệu sẽ không tìm thấy chúng.",
      '<div class="sim-controls" id="eh-mode">' +
      '<button type="button" data-mode="with" class="on">có __hash__</button>' +
      '<button type="button" data-mode="without">chỉ __eq__</button>' +
      "</div>" +
      '<div class="sim-controls">' +
      '<button type="button" data-act="add12">set.add(Fraction(1, 2))</button>' +
      '<button type="button" data-act="add24">set.add(Fraction(2, 4))</button>' +
      '<button type="button" data-act="hash">hash(Fraction(1, 2))</button>' +
      '<button type="button" data-act="lookup">d[Fraction(3, 6)]</button>' +
      '<button type="button" data-act="reset">↺ reset</button>' +
      "</div>" +
      '<div class="sim-stage" style="grid-template-columns:1fr">' +
      '<div class="sim-panel"><div class="ph">Tập hợp hiện tại</div><div id="eh-set"></div></div>' +
      "</div>");

    var mode = "with", members = [];

    function draw() {
      $("#eh-set", el).innerHTML = members.length
        ? members.map(function (m) {
          return '<div class="obj hot"><span class="oid">hash = ' + (mode === "with" ? hashOf(m) : "None") + "</span><span class=\"oname\">Fraction(" + m.n + ", " + m.d + ")</span></div>";
        }).join("") + '<div class="state-line">len(set) = <b>' + members.length + "</b></div>"
        : '<div class="state-line" style="border-top:0;margin-top:0">set rỗng. Thêm hai phân số bằng nhau để xem chúng có gộp làm một không.</div>';
    }

    function gcd(a, b) {
      a = Math.abs(a); b = Math.abs(b);
      while (b) { var t = a % b; a = b; b = t; }
      return a || 1;
    }

    function reduce(n, d) {
      if (d < 0) { n = -n; d = -d; }
      var g = gcd(n, d);
      return { n: n / g, d: d / g };
    }

    function hashOf(m) {
      var r = reduce(m.n, m.d);
      var h = 17;
      h = (h * 31 + r.n) | 0;
      h = (h * 31 + r.d) | 0;
      return Math.abs(h) % 100000;
    }

    function equal(a, b) {
      var ra = reduce(a.n, a.d), rb = reduce(b.n, b.d);
      return ra.n === rb.n && ra.d === rb.d;
    }

    function reset() {
      members = []; draw(); clearLog(ui.log);
      ui.read.innerHTML = "Chú ý dòng <code>print(f.__hash__)</code>: khi bạn định nghĩa <code>__eq__</code>, Python đặt <code>__hash__ = None</code> và object trở nên unhashable.";
    }

    $$("#eh-mode [data-mode]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        mode = b.getAttribute("data-mode");
        $$("#eh-mode [data-mode]", el).forEach(function (x) { x.classList.toggle("on", x === b); });
        reset();
        addLog(ui.log, mode === "with" ? "Đã thêm __hash__ = hash((num, den)) (trên phân số đã tối giản)." : "Đã bỏ __hash__; object không dùng được trong set/dict.", mode === "with" ? "ok" : "dim");
      });
    });

    function add(n, d) {
      if (mode === "without") {
        addLog(ui.log, '<span class="cmd">set.add(Fraction(' + n + ", " + d + "))</span> → <b>TypeError: unhashable type: 'Fraction'</b>", "err");
        ui.read.innerHTML = "Không có <code>__hash__</code>, set không biết đặt object vào bucket nào. Đây là hành vi có chủ đích: object có <code>__eq__</code> mà không hash được thì không nên dùng làm key.";
        return;
      }
      var f = reduce(n, d);
      var normNote = (f.n !== n || f.d !== d) ? " (chuẩn hoá → Fraction(" + f.n + ", " + f.d + "), hash = " + hashOf(f) + ")" : " (hash = " + hashOf(f) + ")";
      var exists = members.some(function (m) { return equal(m, f); });
      if (exists) {
        addLog(ui.log, '<span class="cmd">set.add(Fraction(' + n + ", " + d + "))</span>" + normNote + " → đã có phần tử bằng nó, set giữ nguyên, len = " + members.length, "dim");
      } else {
        members.push(f);
        addLog(ui.log, '<span class="cmd">set.add(Fraction(' + n + ", " + d + "))</span>" + normNote + " → thêm mới, len = " + members.length, "ok");
      }
      draw();
      ui.read.innerHTML = "Hai phân số bằng nhau cho cùng hash nên set nhận ra chúng là một. Nếu bạn hash một giá trị có thể thay đổi, object sẽ “biến mất” khỏi set sau khi sửa.";
    }

    on(el, "add12", function () { add(1, 2); });
    on(el, "add24", function () { add(2, 4); });
    on(el, "hash", function () {
      if (mode === "without") addLog(ui.log, '<span class="cmd">hash(Fraction(1, 2))</span> → <b>TypeError</b>', "err");
      else addLog(ui.log, '<span class="cmd">hash(Fraction(1, 2))</span> → ' + hashOf(reduce(1, 2)), "ok");
    });
    on(el, "lookup", function () {
      if (mode === "without") return addLog(ui.log, '<span class="cmd">d[Fraction(3, 6)]</span> → <b>TypeError: unhashable type</b>', "err");
      var target = reduce(3, 6);
      var found = members.some(function (m) { return equal(m, target); });
      addLog(ui.log, '<span class="cmd">d[Fraction(3, 6)]</span> (hash = ' + hashOf(target) + ") → " + (found ? 'tìm thấy: "half"' : "KeyError (chưa có key tương đương)"), found ? "ok" : "err");
    });
    on(el, "reset", reset);
    reset();
  };

  /* ------------------------------------------------------------
     12 — Iteration protocol
     ------------------------------------------------------------ */
  SIMS["iter"] = function (el) {
    var ui = shell(el, "Mô phỏng · vòng lặp for thực sự làm gì",
      "<code>for</code> gọi <code>iter(c)</code> để lấy iterator, rồi <code>next()</code> đến khi gặp <code>StopIteration</code>. Iterator giữ vị trí; iterable thì không.",
      '<div class="sim-controls">' +
      '<button type="button" data-act="iter">it = iter(c)</button>' +
      '<button type="button" data-act="next">next(it)</button>' +
      '<button type="button" data-act="loop">for x in c (chạy hết)</button>' +
      '<button type="button" data-act="reset">↺ reset</button>' +
      "</div>" +
      '<div class="sim-stage">' +
      '<div class="sim-panel"><div class="ph">Course c</div><div id="iter-c"></div></div>' +
      '<div class="sim-panel"><div class="ph">Iterator it</div><div id="iter-it"></div></div>' +
      "</div>");

    var students = ["An", "Binh", "Chi"], index = 0, hasIter = false;

    function draw(last) {
      $("#iter-c", el).innerHTML = students.map(function (s, i) {
        return '<div class="obj ' + (hasIter && i === index ? "hot" : "") + '"><span class="oid">c[' + i + "]</span><span class=\"oname\">" + s + "</span></div>";
      }).join("");
      $("#iter-it", el).innerHTML = hasIter
        ? '<div class="obj hot"><span class="oid">Countdown/CourseIterator</span><span class="oname">index = ' + index + "</span>" +
        "<span>" + (index >= students.length ? "đã cạn" : "next → " + students[index]) + "</span></div>"
        : '<div class="state-line" style="border-top:0;margin-top:0">chưa có iterator. <code>iter(c)</code> trả về một object mới.</div>';
      if (last) $("#iter-it", el).innerHTML += '<div class="state-line">' + last + "</div>";
    }

    function setRead(h) { ui.read.innerHTML = h; }

    on(el, "iter", function () {
      hasIter = true; index = 0;
      draw();
      addLog(ui.log, '<span class="cmd">it = iter(c)</span> → gọi c.__iter__(), trả về iterator mới ở vị trí 0', "ok");
      setRead("Mỗi lần <code>iter(c)</code> là một iterator <b>mới</b>. Đó là lý do bạn có thể lặp một list nhiều lần.");
    });

    on(el, "next", function () {
      if (!hasIter) return addLog(ui.log, "Chưa có iterator — bấm iter(c) trước.", "err");
      if (index >= students.length) {
        addLog(ui.log, '<span class="cmd">next(it)</span> → <b>StopIteration</b>', "err");
        setRead("Iterator đã cạn. Gọi tiếp vẫn luôn ném <code>StopIteration</code>; nó không tự quay lại đầu.");
        draw("next → StopIteration");
        return;
      }
      var v = students[index];
      index++;
      draw();
      addLog(ui.log, '<span class="cmd">next(it)</span> → "' + v + '" (index = ' + index + ")", "ok");
      setRead("Mỗi <code>next</code> trả một giá trị và <b>tự tăng vị trí</b>. Khi hết, nó ném ngoại lệ để <code>for</code> biết dừng.");
    });

    on(el, "loop", function () {
      hasIter = true; index = 0;
      draw();
      addLog(ui.log, "for x in c: → it = iter(c); next(it) lần lượt trả " + students.map(function (s) { return '"' + s + '"'; }).join(", ") + " rồi StopIteration", "ok");
      index = students.length;
      draw("đã cạn sau vòng lặp");
      setRead("Sau <code>for</code>, iterator tạm đã cạn. Nhưng <code>c</code> vẫn là iterable — vòng <code>for</code> tiếp theo sẽ gọi <code>iter(c)</code> mới.");
    });

    on(el, "reset", function () {
      hasIter = false; index = 0; clearLog(ui.log); draw();
      setRead("Một container nên trả iterator mới mỗi lần, thay vì tự giữ vị trí.");
    });

    draw();
  };

  /* ------------------------------------------------------------
     13 — MRO & super()
     ------------------------------------------------------------ */
  SIMS["mro"] = function (el) {
    var scenarios = {
      intern: {
        label: "Intern.describe()",
        chain: ["Intern", "Employee", "object"],
        steps: [
          { node: 0, text: "<code>i.describe()</code>: bắt đầu từ <code>type(i)</code> = Intern. MRO: Intern → Employee → object.", read: "Python luôn bắt đầu từ class thật của object, không phải class bạn đang cầm biến." },
          { node: 0, text: "Intern.__dict__ <b>không có</b> <code>describe</code> → đi tiếp sang Employee.", read: "Tìm theo MRO, dừng ở kết quả đầu tiên." },
          { node: 1, text: "Employee có <code>describe</code> → gọi <code>Employee.describe(i)</code>.", read: "Phương thức của class cha nhận <code>self</code> là một Intern." },
          { node: 0, text: "Bên trong: <code>self.pay()</code>. <code>self</code> là Intern nên tra cứu <b>lại từ Intern</b> → thấy <code>Intern.pay</code>.", read: "Đây là dynamic dispatch: cùng một dòng code, hành vi phụ thuộc object thật." },
          { node: 0, text: "<code>Intern.pay()</code> trả <code>10_000_000 * 0.5 = 5_000_000.0</code>. Kết quả: “Binh earns 5,000,000”.", read: "Không cần if/else theo loại nhân viên — mỗi subclass tự trả lời." }
        ]
      },
      manager: {
        label: "Manager.pay() với super()",
        chain: ["Manager", "Employee", "object"],
        steps: [
          { node: 0, text: "<code>m.pay()</code>: tìm từ Manager → <b>thấy</b> <code>Manager.pay</code> ngay.", read: "Override nghĩa là phương thức của subclass được chọn trước." },
          { node: 0, text: "Trong <code>Manager.pay</code>: <code>super().pay()</code> → “class đứng sau Manager trong MRO”, tức Employee.", read: "<code>super()</code> không phải “class cha trực tiếp” theo nghĩa cứng; nó là bước tiếp theo trong MRO (quan trọng khi đa kế thừa)." },
          { node: 1, text: "<code>Employee.pay()</code> trả <code>self.salary</code> = 40,000,000.", read: "Base xử lý phần chung; subclass chỉ thêm phần riêng." },
          { node: 0, text: "Quay lại Manager: cộng <code>self.bonus</code> 10,000,000 → 50,000,000.", read: "Kết quả cuối: 50,000,000. Không có dòng code nào được copy." }
        ]
      }
    };

    var key = "intern", step = 0;

    var ui = shell(el, "Mô phỏng · MRO và super()",
      "Chọn một lời gọi rồi đi từng bước. Các ô class sáng lên theo nơi Python đang tìm phương thức.",
      '<div class="seg" id="mro-tabs">' +
      '<button type="button" data-sc="intern" class="on">i.describe()</button>' +
      '<button type="button" data-sc="manager">m.pay() + super()</button>' +
      "</div>" +
      '<div class="sim-controls">' +
      '<button type="button" data-act="step">bước tiếp →</button>' +
      '<button type="button" data-act="all">chạy hết</button>' +
      '<button type="button" data-act="reset">↺ reset</button>' +
      "</div>" +
      '<div class="sim-panel" style="margin-bottom:10px"><div class="ph">MRO</div><div id="mro-chain"></div><div class="state-line" id="mro-code"></div></div>' +
      '<div class="sim-panel"><div class="ph">Bước hiện tại</div><div id="mro-text" class="sim-desc" style="margin:0"></div></div>');

    function sc() { return scenarios[key]; }

    function draw() {
      var s = sc();
      $("#mro-chain", el).innerHTML = s.chain.map(function (c, i) {
        var active = step > 0 && i === s.steps[Math.min(step, s.steps.length) - 1].node;
        return '<div class="obj ' + (active ? "hot" : "") + '" style="margin-right:4px"><span class="oname">' + c + "</span>" +
          (i < s.chain.length - 1 ? '<span class="oid">next →</span>' : '<span class="oid">root</span>') + "</div>" +
          (i < s.chain.length - 1 ? '<span style="color:var(--faint);margin-right:4px">→</span>' : "");
      }).join("");
      $("#mro-code", el).innerHTML = key === "intern"
        ? "class Intern(Employee):\n    def pay(self) -> float:\n        return self.salary * 0.5"
        : "class Manager(Employee):\n    def pay(self) -> float:\n        return super().pay() + self.bonus";
      $("#mro-code", el).style.whiteSpace = "pre";
      $("#mro-code", el).style.fontFamily = "var(--mono)";
      $("#mro-code", el).style.fontSize = "11px";
      if (step === 0) {
        $("#mro-text", el).innerHTML = "Bấm <b>bước tiếp</b> để bắt đầu: " + s.label;
      } else {
        $("#mro-text", el).innerHTML = s.steps[step - 1].text;
        ui.read.innerHTML = s.steps[step - 1].read;
      }
    }

    function nextStep() {
      if (step >= sc().steps.length) {
        addLog(ui.log, "Đã hết các bước.", "dim");
        return;
      }
      step++;
      var s = sc().steps[step - 1];
      addLog(ui.log, "Bước " + step + ": " + s.text, "");
      draw();
    }

    on(el, "step", nextStep);
    on(el, "all", function () {
      while (step < sc().steps.length) nextStep();
    });
    on(el, "reset", function () {
      step = 0; clearLog(ui.log); draw();
      ui.read.innerHTML = "Bấm từng bước để thấy Python tìm phương thức ở đâu và <code>self</code> được dùng lại như thế nào.";
    });
    $$("#mro-tabs [data-sc]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        key = b.getAttribute("data-sc");
        $$("#mro-tabs [data-sc]", el).forEach(function (x) { x.classList.toggle("on", x === b); });
        step = 0; clearLog(ui.log); draw();
      });
    });

    draw();
  };

  window.SIMS = SIMS;
})();
