window.OOP_DATA.lectures.push({
  id: "00",
  num: "00",
  short: "Giới thiệu khoá",
  title: "Giới thiệu khoá học",
  en: "Course Introduction",
  blurb: "Khoá học dạy tư duy hướng đối tượng, thiết kế lớp và mô hình đối tượng của Python 3.12+. Chương này là bản đồ: bạn sẽ đi qua những gì, được đánh giá thế nào, và nên học ra sao.",
  goals: [
    "Nắm chuỗi chủ đề của 8 bài giảng và quan hệ giữa chúng.",
    "Biết chính xác cách tính điểm, yêu cầu đồ án và các mốc nộp.",
    "Hiểu quy ước code, bộ công cụ, và ranh giới liêm chính học thuật.",
    "Biết cách dùng lý thuyết — mô phỏng — phản ví dụ — bài tập trong trang này."
  ],
  sections: [
    {
      id: "what",
      kind: "theory",
      title: "Khoá học này thực sự dạy gì",
      blocks: [
        { t: "p", html: "Mục tiêu không phải là học thuộc định nghĩa bốn tính chất của OOP. Mục tiêu là <strong>phân tích một vấn đề, thiết kế lớp, và viết được chương trình Python có mô hình đối tượng đúng</strong> — có thể mở rộng, có thể kiểm thử, có thể giải thích cho người khác." },
        { t: "p", html: "Khoá học được thiết kế quanh sáu chuẩn đầu ra (CLO). Mỗi chương trong trang này ánh xạ trực tiếp tới một hoặc vài CLO, nên khi ôn thi bạn có thể truy ngược từ câu hỏi về đúng bài giảng." },
        {
          t: "table",
          head: ["CLO", "Sinh viên có thể"],
          rows: [
            ["CLO1", "Giải thích các khái niệm OOP (trừu tượng, đóng gói, kế thừa, đa hình) và so sánh OOP với lập trình thủ tục."],
            ["CLO2", "Mô hình hoá lớp và quan hệ giữa chúng bằng biểu đồ lớp UML."],
            ["CLO3", "Cài đặt lớp Python với mô hình đối tượng đúng: khởi tạo, class/instance attribute, property, special method."],
            ["CLO4", "Áp dụng kế thừa, đa hình, abstract base class và protocol để xây chương trình dễ mở rộng."],
            ["CLO5", "Viết code đúng và bền với thư viện chuẩn, xử lý ngoại lệ, context manager và unit test."],
            ["CLO6", "Áp dụng quy ước code và các design pattern cơ bản trong đồ án nhóm."]
          ],
          caption: "Sáu chuẩn đầu ra của môn học."
        },
        { t: "p", html: "Ngôn ngữ là <strong>Python 3.12 trở lên</strong>. Môn học dùng các tính năng hiện đại như <code>@override</code> và từ khoá <code>type</code> alias (từ 3.12), cùng generic dựng sẵn <code>list[int]</code> (từ 3.9) và union <code>X | None</code> (từ 3.10)." },
        { t: "note", tone: "info", html: "<strong>Giảng viên &amp; tài liệu.</strong> Giảng viên: TS. Trần Duy Hoàng (<code>tdhoang@fit.hcmus.edu.vn</code>) · Trợ giảng: ThS. Phạm Nguyễn Sơn Tùng (<code>pnstung@fit.hcmus.edu.vn</code>). Giáo trình chính: <em>Phương pháp lập trình hướng đối tượng</em> (Trần Đan Thư et al., 2020) và <em>Python 3 Object-Oriented Programming</em> (Lott &amp; Phillips, 4th ed., 2021); tham khảo thêm GoF (1995), <em>Fluent Python</em>, <em>Effective Python</em> và <code>docs.python.org</code>." },
        { t: "note", tone: "key", html: "Cách học hiệu quả nhất với môn này: sau mỗi khái niệm, hãy tự hỏi <em>“nếu bỏ đặc điểm này đi thì chương trình hỏng ở đâu?”</em>. Trang này được tổ chức quanh đúng câu hỏi đó." }
      ]
    },
    {
      id: "map",
      kind: "insight",
      title: "Bản đồ 8 chương",
      blocks: [
        { t: "p", html: "Các chương không rời rạc. Chúng xây lên nhau: từ khung môn học, hàm và quy ước code, đến lớp, đến quan hệ giữa lớp, rồi vòng đời, đóng gói, giao thức của Python, và cuối cùng là kế thừa." },
        {
          t: "table",
          head: ["Chương", "Câu hỏi trung tâm", "Liên kết"],
          rows: [
            ['<a href="#/lecture/00">00 · Giới thiệu khoá học</a>', "Khoá học đánh giá thế nào và quy ước công cụ ra sao?", "Chuẩn đầu ra, đồ án, liêm chính"],
            ['<a href="#/lecture/01">01 · Python for OOP</a>', "Làm sao viết hàm, module và type hint đủ sạch để xây lớp?", "Nền tảng công cụ cho mọi chương sau"],
            ['<a href="#/lecture/02">02 · Nhập môn OOP</a>', "Class, object, self và giao diện công khai là gì?", "Bốn trụ cột; black-box"],
            ['<a href="#/lecture/03">03 · UML & quan hệ</a>', "Hai lớp liên quan với nhau theo kiểu nào?", "IS-A / HAS-A; multiplicity"],
            ['<a href="#/lecture/04">04 · Vòng đời & mô hình</a>', "Object được tạo, chia sẻ, copy và huỷ ra sao?", "Tên, tham chiếu, __init__, GC"],
            ['<a href="#/lecture/05">05 · Đóng gói & property</a>', "Làm sao bảo vệ invariant và giấu cài đặt?", "Property, dataclass, Tell-Don't-Ask"],
            ['<a href="#/lecture/06">06 · Special methods</a>', "Làm sao object hoạt động như kiểu dựng sẵn?", "Toán tử, so sánh, vòng lặp"],
            ['<a href="#/lecture/07">07 · Kế thừa</a>', "Khi nào nên kế thừa, và kế thừa chạy thế nào?", "MRO, super(), LSP"]
          ],
          caption: "Tám bài giảng có trong trang. Phần tiếp theo của môn (08–13): 08 Đa hình (duck typing, ABC, Protocol) · 09 Đa kế thừa & Mixins (C3 MRO) · 10 Ngoại lệ & with · 11 Unit test pytest & SOLID · 12 Design Patterns (Singleton, Factory, Composite, Adapter, Strategy, Observer) · 13 Ôn tập."
        },
        { t: "p", html: "Bốn trụ cột xuất hiện xuyên suốt: <strong>trừu tượng</strong> (chương 02, 03), <strong>đóng gói</strong> (05), <strong>kế thừa</strong> (07), <strong>đa hình</strong> (07 và bài 08). Đừng học chúng như bốn định nghĩa riêng lẻ — chúng là bốn cách nhìn cùng một mô hình." },
        { t: "note", tone: "info", html: "Nếu chỉ có 20 phút trước buổi lab, hãy đọc mục tóm tắt cuối mỗi chương và làm quiz. Nếu có một buổi, đi theo thứ tự và tự tay bấm các mô phỏng." }
      ]
    },
    {
      id: "grading",
      kind: "theory",
      title: "Đánh giá, đồ án và các mốc",
      blocks: [
        { t: "p", html: "Điểm gồm bốn phần: <strong>lab 20%</strong>, <strong>mid-term 10%</strong>, <strong>đồ án nhóm 20%</strong> và <strong>final 50%</strong>. Bảng dưới cộng đúng 100%. Lưu ý: dòng tóm tắt trên slide ghi “Theory = 70%, Lab = 30%” không khớp với chính bảng thành phần — khi tính điểm, hãy dùng bảng. Final vẫn là phần lớn nhất, nên không thể bù bằng lab." },
        {
          t: "table",
          head: ["Thành phần", "Trọng số", "CLO"],
          rows: [
            ["Bài tập lab", "20%", "CLO3, CLO4, CLO5"],
            ["Mid-term", "10%", "CLO1–CLO3, CLO5"],
            ["Đồ án nhóm", "20%", "CLO2–CLO6"],
            ["Final exam", "50%", "CLO1–CLO5"],
            ["Tổng", "100%", "—"]
          ],
          caption: "Bảng cộng 100%. Dòng “Theory = 70%, Lab = 30%” trên slide mâu thuẫn với bảng; trang này dùng trọng số trong bảng. Mid-term phủ bài 01–06."
        },
        { t: "p", html: "Đồ án là phần duy nhất buộc bạn phải ghép mọi thứ lại. Nhóm 2–3 sinh viên, chọn một chủ đề (thư viện, khách sạn, rạp phim, file system, board game…), làm ứng dụng console hoặc GUI đơn giản (như Tkinter hoặc pygame — không bắt buộc), và phải đáp ứng các yêu cầu kỹ thuật tối thiểu:" },
        {
          t: "list",
          items: [
            "Ít nhất <strong>8 lớp</strong>, có biểu đồ lớp UML đi kèm.",
            "Một <strong>hierarchy kế thừa có đa hình</strong> (ABC hoặc protocol).",
            "Ít nhất <strong>2 design pattern</strong>; xử lý ngoại lệ và context manager.",
            "Type hint được <code>mypy</code> kiểm tra; code theo PEP 8, <code>ruff</code> sạch.",
            "Git repo có commit của mọi thành viên; unit test bằng <code>pytest</code>."
          ]
        },
        {
          t: "table",
          head: ["Mốc", "Tuần", "Sản phẩm", "Trọng số đồ án"],
          rows: [
            ["M1", "7", "Proposal, danh sách tính năng, biểu đồ lớp nháp", "20%"],
            ["M2", "10", "Các lớp cốt lõi, unit test đầu tiên, cập nhật biểu đồ", "20%"],
            ["M3", "13", "Đủ tính năng, pattern, xử lý ngoại lệ, test", "20%"],
            ["M4", "14", "Demo, báo cáo cuối, Q&A cá nhân", "40%"]
          ],
          caption: "Điểm cá nhân có thể khác điểm nhóm, dựa trên lịch sử Git và phần Q&A."
        },
        { t: "note", tone: "warn", html: "Đừng để đồ án thành “8 lớp hình thức”. Giảng viên sẽ hỏi tại sao một lớp tồn tại, quan hệ của nó là gì, và nếu bỏ nó đi thì chương trình hỏng ở đâu. Một hierarchy đúng nghĩa quan trọng hơn số lượng lớp." }
      ]
    },
    {
      id: "integrity",
      kind: "insight",
      title: "Quy ước, công cụ và liêm chính",
      blocks: [
        { t: "p", html: "Môi trường chuẩn của môn: Python 3.12+, VS Code hoặc PyCharm, <code>ruff</code> để lint/format, <code>mypy</code> để kiểm tra kiểu, <code>pytest</code> để test, Git để quản lý phiên bản, PlantUML hoặc draw.io để vẽ UML." },
        { t: "p", html: "Ba lệnh nên chạy trước mỗi lần nộp: <code>ruff check .</code>, <code>ruff format .</code>, <code>mypy --strict .</code>. Tài liệu, thông báo, thảo luận chung và nộp bài đều qua <strong>Moodle</strong>; chỉ nộp source, <code>pyproject.toml</code> hoặc <code>requirements.txt</code> (không nộp virtual environment hay <code>__pycache__</code>). <strong>Bài nộp trễ hạn không được chấp nhận.</strong>" },
        { t: "note", tone: "bad", html: "<strong>Liêm chính học thuật.</strong> Không copy bài của bạn bè dù được cho phép và không để người khác chép bài mình; không copy Internet/AI mà không trích dẫn. Vi phạm lần đầu: 0 điểm phần liên quan; lần hai: trượt môn và bị báo lên Khoa." },
        { t: "p", html: "AI được phép dùng để <em>giải thích khái niệm, gợi ý debug, review code của bạn, đề xuất test case</em>. Không được nộp giải pháp do AI viết như bài của mình, không dùng AI trong thi. Mọi bài nộp phải khai báo công cụ AI và mục đích; giảng viên có thể kiểm tra vấn đáp để xác minh bạn hiểu từng dòng code." },
        { t: "p", html: "Trang này được viết theo tinh thần đó: nó giải thích và cho bài tập để bạn tự viết, không đưa sẵn đáp án trước khi bạn thử. Nút “Xem lời giải” chỉ nên dùng sau khi đã chạy test ít nhất một lần." }
      ]
    },
    {
      id: "how",
      kind: "insight",
      title: "Cách dùng trang này",
      blocks: [
        { t: "p", html: "Mỗi chương có cùng một nhịp. Bạn có thể đi thẳng, hoặc nhảy tới phần mình cần." },
        {
          t: "table",
          head: ["Thành phần", "Bạn làm gì", "Vì sao hiệu quả"],
          rows: [
            ["<strong>Lý thuyết</strong>", "Đọc một khái niệm, một đoạn code nhỏ, một bảng đối chiếu.", "Ít chữ hơn slide nhưng giữ đúng thuật ngữ và ví dụ gốc."],
            ["<strong>Mô phỏng</strong>", "Bấm từng bước, thay đổi trạng thái, xem Python làm gì.", "Biến khái niệm trừu tượng thành chuỗi nhân–quả."],
            ["<strong>Ví dụ / phản ví dụ</strong>", "So cách đúng với cách sai đặt cạnh nhau.", "Học từ hệ quả, không học thuộc quy tắc."],
            ["<strong>Thực hành</strong>", "Viết code trong editor, chạy test Python thật.", "Tự chấm ngay, thấy lỗi cụ thể."],
            ["<strong>Quiz</strong>", "Trả lời câu hỏi, đọc giải thích.", "Phát hiện lỗ hổng trước khi thi."]
          ]
        },
        { t: "note", tone: "key", html: "Mục chỉ được đánh dấu đã đọc khi bạn bấm <strong>Đã hiểu</strong> hoặc giữ nó trong tầm mắt khoảng 9 giây. Quiz lưu điểm tốt nhất; bài tập lưu code nháp và trạng thái hoàn thành. Tất cả nằm trong <code>localStorage</code> của trình duyệt." },
        { t: "p", html: "Bài tập dùng <strong>Pyodide</strong> để chạy Python ngay trong trang. Lần chạy đầu cần mạng để tải khoảng 10 MB; sau đó trình duyệt cache lại. Nếu offline, bạn vẫn đọc được lời giải và tự đánh dấu hoàn thành." }
      ]
    }
  ],
  exercises: [
    {
      id: "setup",
      title: "Thiết lập môi trường và kiểm tra quy trình",
      file: "checklist",
      manual: true,
      brief: "Không có code để chấm tự động. Đây là danh sách kiểm tra môi trường — hãy làm thật một lần để những chương sau không bị chặn.",
      tasks: [
        "Tạo thư mục làm việc và một virtual environment bằng <code>python -m venv .venv</code>.",
        "Cài <code>ruff</code>, <code>mypy</code>, <code>pytest</code>; chạy thử từng lệnh.",
        "Tạo file <code>hello.py</code> có docstring, type hint và một hàm nhỏ; chạy <code>ruff check</code> và <code>mypy --strict</code>.",
        "Khởi tạo Git repo, tạo commit đầu tiên.",
        "Cài extension PlantUML (hoặc mở draw.io) và render thử một class box."
      ],
      checklist: [
        "Đã tạo và kích hoạt được virtual environment.",
        "<code>ruff check .</code> chạy được và báo lỗi đúng chỗ.",
        "<code>mypy --strict hello.py</code> không báo lỗi với code đã có type hint.",
        "<code>pytest</code> chạy được một test đơn giản.",
        "Đã commit lần đầu và biết cách xem <code>git log</code>."
      ],
      hint: "Nếu <code>python</code> trỏ sai phiên bản, dùng <code>py -3.12</code> trên Windows hoặc <code>python3.12</code> trên macOS/Linux để tạo venv. Với <code>hello.py</code> (chi tiết sẽ học ở chương 01), bạn có thể thử nhanh:<br><code>def greet(name: str) -> str:<br>&nbsp;&nbsp;&nbsp;&nbsp;\"\"\"Return a greeting.\"\"\"<br>&nbsp;&nbsp;&nbsp;&nbsp;return f\"Hello, {name}!\"</code>"
    }
  ],
  quiz: [
    {
      type: "mcq",
      ref: "grading",
      q: "Thành phần nào chiếm trọng số lớn nhất trong điểm môn học?",
      options: ["Bài tập lab (20%)", "Mid-term (10%)", "Đồ án nhóm (20%)", "Final exam (50%)"],
      answer: 3,
      why: "Final exam chiếm 50% tổng điểm. Điểm lab chỉ 20%; đừng dồn toàn bộ công sức vào lab rồi mất phần lý thuyết."
    },
    {
      type: "mcq",
      ref: "grading",
      q: "Theo bảng grading, mid-term, đồ án nhóm và final cộng lại chiếm bao nhiêu phần trăm?",
      options: ["50%", "70%", "80%", "100%"],
      answer: 2,
      why: "10% + 20% + 50% = 80%. Slide có dòng tóm tắt “Theory = 70%”, nhưng bảng thành phần cộng lại là 80%; lab là 20%."
    },
    {
      type: "mcq",
      ref: "grading",
      q: "Đồ án môn học yêu cầu tối thiểu bao nhiêu lớp?",
      options: ["4 lớp", "6 lớp", "8 lớp", "12 lớp"],
      answer: 2,
      why: "Yêu cầu là ít nhất 8 lớp, kèm biểu đồ UML, một hierarchy kế thừa có đa hình và ít nhất 2 design pattern."
    },
    {
      type: "mcq",
      ref: "grading",
      q: "Mid-term bao phủ những bài giảng nào?",
      options: ["01–03", "01–06", "01–08", "Toàn bộ 13 bài"],
      answer: 1,
      why: "Mid-term covers lectures 01–06. Final mới phủ rộng hơn."
    },
    {
      type: "mcq",
      ref: "integrity",
      q: "Cách dùng AI nào được phép trong môn học?",
      options: [
        "Dán đề bài cho AI và nộp nguyên code AI viết, miễn là chạy được.",
        "Dùng AI trong phòng thi nếu không ai thấy.",
        "Nhờ AI giải thích khái niệm, gợi ý debug, review code của mình — và khai báo đã dùng.",
        "Dùng AI nhưng không cần khai báo nếu chỉ lấy ý tưởng."
      ],
      answer: 2,
      why: "AI được phép cho việc hiểu bài, debug, review và gợi ý test. Nộp giải pháp AI như bài của mình là vi phạm; mọi lần dùng phải khai báo công cụ và mục đích."
    },
    {
      type: "mcq",
      ref: "grading",
      q: "Trong bốn mốc đồ án, mốc nào có trọng số lớn nhất?",
      options: ["M1 — proposal", "M2 — lớp cốt lõi", "M3 — đủ tính năng", "M4 — demo + báo cáo + Q&A"],
      answer: 3,
      why: "M4 chiếm 40% điểm đồ án. Đây là lúc demo và trả lời cá nhân, nên đừng để dồn toàn bộ việc hoàn thiện vào tuần cuối."
    },
    {
      type: "mcq",
      ref: "grading",
      q: "Điều nào sau đây KHÔNG phải yêu cầu kỹ thuật của đồ án?",
      options: [
        "Có ít nhất một hierarchy kế thừa có đa hình.",
        "Có ít nhất hai design pattern.",
        "Phải dùng GUI bằng Tkinter hoặc pygame.",
        "Có unit test bằng pytest và type hint được mypy kiểm tra."
      ],
      answer: 2,
      why: "Ứng dụng có thể là console hoặc GUI đơn giản; GUI không bắt buộc. Các yêu cầu còn lại đều có trong slide."
    },
    {
      type: "input",
      ref: "grading",
      q: "Tổng trọng số của bài tập lab và đồ án nhóm là bao nhiêu phần trăm? (nhập số)",
      accept: ["40", "40%"],
      placeholder: "ví dụ: 25",
      why: "Lab 20% + đồ án 20% = 40%. Final 50%, mid-term 10%."
    }
  ]
});
