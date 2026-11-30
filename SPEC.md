# OOP Lab — Spec chuyển giao

> Web học kiến thức lập trình hướng đối tượng (OOP) từ 8 file PDF bài giảng, qua lý thuyết, mô phỏng tương tác, ví dụ, phản ví dụ, bài tập thực hành và tự chấm điểm. Giao diện tối giản, chạy tĩnh (không build).

- **Thư mục dự án:** `D:/OOP/tong_hop` (project root)
- **Git:** repo gốc `D:/OOP` (master, chưa có commit). Toàn bộ file trong `tong_hop/` đang ở trạng thái untracked.
- **Ngôn ngữ nội dung:** tiếng Việt; thuật ngữ và code Python giữ tiếng Anh.
- **Ngày tạo:** 25/11/2026.

---

## 1. Mục tiêu & phạm vi

Giúp sinh viên tự học môn **Lập trình hướng đối tượng (Python 3.12+)** từ 8 bài giảng của Trần Duy Hoàng (Khoa CNTT, HCMUS). Mỗi chương gồm:

1. **Lý thuyết** ngắn, có ví dụ và phản ví dụ (so sánh đúng/sai).
2. **Mô phỏng tương tác** (13 sim) để tự tay thay đổi trạng thái.
3. **Bài tập thực hành** (19 bài) chạy Python thật trong trình duyệt (Pyodide), tự chấm bằng `assert`.
4. **Tự chấm điểm** qua quiz cuối chương (68 câu) và thi thử tổng hợp (15 câu).
5. **Theo dõi tiến độ** (đọc mục, quiz, bài tập) lưu trong `localStorage`.

Chương 00 không có code exercise, thay bằng checklist thiết lập môi trường. Chương 03 và 07 có bài tập manual (vẽ UML / phân tích LSP) vì không chấm tự động được.

---

## 2. Tech stack & runtime

- **Static SPA**, không build, không framework, không package manager.
- HTML/CSS/JS thuần (classic `<script>`, không module).
- Hash router: `#/`, `#/lecture/0N`, `#/exam`, `#/progress`.
- **Pyodide** CDN `v0.26.4` (Python 3.12) tải lazy khi chạy bài tập; cần mạng. Offline vẫn xem được lời giải.
- Chạy qua static server (`python -m http.server`) hoặc `file://` (Pyodide có thể bị CORS trên `file://`).
- Lưu trữ: `localStorage` key `oop-lab-v1` (tiến độ/điểm/code nháp), `oop-lab-theme` (theme).
- Theme: dark mặc định theo `prefers-color-scheme`, có nút chuyển sáng/tối (chống FOUC bằng inline script trong `<head>`).

---

## 3. Cấu trúc thư mục

```
tong_hop/
├── index.html                 # Shell: sidebar/topbar, load data → sims/quiz/practice/app
├── assets/
│   └── style.css              # Design system tối giản, dark/light, sim/quiz/exercise/UML
├── data/
│   ├── index.js               # window.OOP_DATA = { title, tool, source, lectures: [] }
│   └── lecture00.js … lecture07.js   # Nội dung từng chương
├── js/
│   ├── sims.js                # 13 mô phỏng (window.SIMS)
│   ├── quiz.js                # Engine quiz (mcq/multi/input)
│   ├── practice.js            # Editor + lazy Pyodide runner
│   └── app.js                 # Router, render, progress, theme
├── SPEC.md                    # (file này)
├── _txt/                      # Text trích từ PDF (scratch, nên xóa trước deploy)
├── _check/                    # Harness & script test CDP (scratch)
├── _shots/                    # Screenshot kiểm tra (scratch)
├── _chrome/ _chrome2/         # Profile Chrome debug (scratch)
└── *.pdf                      # 8 bài giảng gốc
```

**Lưu ý:** thư mục `_txt`, `_check`, `_shots`, `_chrome`, `_chrome2` là file tạm của quá trình phát triển — nên xóa trước khi bàn giao/deploy.

---

## 4. Kiến trúc & luồng dữ liệu

### 4.1 Dữ liệu

`data/index.js` tạo `window.OOP_DATA`. Mỗi `data/lectureNN.js` push một object vào `window.OOP_DATA.lectures`:

```js
{
  id: "02",
  title: "...",
  en: "Introduction to OOP",
  blurb: "...",
  sections: [
    { id: "procedural", kind: "theory", title: "...", blocks: [
        { t: "p", html: "..." },
        { t: "code", code: "...", caption: "..." },
        { t: "compare", wrongTitle, wrongCode, wrongNote, rightTitle, rightCode, rightNote },
        { t: "table", head, rows, caption },
        { t: "sim", id: "self" },
        { t: "diagram", caption, spec },
        { t: "list", items },
        { t: "note", tone, html },
        { t: "checklist", items },
        { t: "html", html }
    ]}
  ],
  exercises: [ { id, title, manual?, starter, solution, tests, hint } ],
  quiz: [ { type, q, ref, options?, answer?, accept?, code?, why } ]
}
```

- `data-sim` placeholder được `mountWidgets()` thay bằng sim tương ứng từ `window.SIMS`.
- `onComplete` của quiz gọi `OOP_APP.recordQuiz`.

### 4.2 Router (hash-based)

`js/app.js` parse hash → render view vào `#view`, set crumbs, active nav, scroll top (instant), focus view.

Routes: `/` (home), `/lecture/NN`, `/exam`, `/progress`.

### 4.3 Mô phỏng (`js/sims.js`)

13 sim: `args`, `self`, `refs`, `attr`, `defaults`, `copy`, `own`, `uml`, `property`, `mangling`, `eqhash`, `iter`, `mro`. Mỗi sim `shell()` tạo khung `.sim` với log + read line; dùng helper `addLog`, `clearLog`, `on`, `segmented`.

### 4.4 Quiz (`js/quiz.js`)

- Hỗ trợ `mcq`, `multi`, `input`.
- Chấm ngay, hiện giải thích, nút làm lại.
- Callback `onComplete(score, total)` để lưu best.
- Mỗi câu có `ref` = id mục lý thuyết cùng chương; sau khi nộp, phần giải thích có nút **↩ Xem lại lý thuyết: <tên mục>** gọi `OOP_APP.gotoSection(lectureId, refId)` — nhảy trong cùng chương hoặc chuyển chương rồi cuộn tới `#sec-<ref>` và nhấp sáng mục đó một nhịp. Trang thi thử dùng `_src` của từng câu để dẫn về đúng chương gốc. `opts.refTitle(lecId, refId)` do `app.js` cấp tên mục.

### 4.5 Bài tập (`js/practice.js`)

- Editor textarea + nút chạy/chấm.
- Lazy load Pyodide; chạy code user + test (`assert`) trong cùng namespace.
- Lưu code nháp vào `localStorage`.
- Với `AssertionError`, panel tự tách câu `assert` đang sai (kể cả assert nhiều dòng trong `[ ]`) thành **Kỳ vọng** (vế phải của `==`/`is`) và **Nhận được** (message truyền vào assert, nếu message không phải chuỗi literal — message literal hiện thành **Ghi chú**).
- Kết quả chấm kiểu LeetCode: pass → `n/n test case đạt`; fail → badge `Fail`, test thứ mấy/tổng, số test đã đạt, loại lỗi (`AssertionError`, `TypeError`, `NameError`…) kèm giải thích tiếng Việt, dòng gây lỗi và traceback thu gọn. Runner `compile()` code/test với filename `<code>`/`<tests>` để phân biệt lỗi phát sinh trong code người học hay tại test case; số test = số câu `assert` cấp cao nhất trong chuỗi test.
- Nút **Copy test (main.py)**: copy ra file Python chạy được — code hiện tại của người học ở cấp module + toàn bộ test case bọc trong `def main()` (in `PASS` / `FAIL` + traceback). Thông điệp in ra dùng ASCII để không lỗi `UnicodeEncodeError` trên console Windows cp1252. Bài manual không có nút này.
- Auto đánh dấu hoàn thành khi pass.

### 4.6 Tiến độ (`js/app.js`)

- `store`: `{ read: { "02/procedural": true }, quiz: { "02": {best,total} }, exercises: { "02/bank": true }, last, theme }`.
- Tính % theo từng chương: đọc mục (50%), quiz (35%), bài tập (15%) (nếu chương không có bài tập: 65% đọc mục, 35% quiz).
- Tổng khoá: trung bình 8 chương.

---

## 5. Inventory nội dung

| Chương | Tiêu đề | Mục | Sim | So sánh | Bài tập | Câu hỏi |
|---|---|---|---|---|---|---|
| 00 | Giới thiệu khoá học | 5 | 0 | 0 | 1 (manual) | 8 |
| 01 | Python for OOP | 7 | 1 | 2 | 3 | 9 |
| 02 | Nhập môn OOP | 7 | 1 | 1 | 3 (1 manual) | 8 |
| 03 | UML & quan hệ | 5 | 1 | 1 | 2 (1 manual) | 7 |
| 04 | Vòng đời & mô hình | 5 | 5 | 2 | 2 | 9 |
| 05 | Đóng gói & property | 5 | 2 | 3 | 3 | 9 |
| 06 | Special methods | 6 | 2 | 1 | 4 | 9 |
| 07 | Kế thừa | 5 | 1 | 4 | 4 (1 manual) | 9 |
| **Tổng** | | **45** | **13** | **14** | **22** | **68** |

Bài tập tự động (18): L01 ×3, L02 ×2, L03 ×1, L04 ×2, L05 ×3, L06 ×4, L07 ×3. Bài tập manual (4): L00 setup, L02 hotel, L03 UML, L07 LSP.

---

## 6. Routes & màn hình

- `/` — tổng quan: hero, stats (8/13/19/68), card "học tiếp", chương trình.
- `/lecture/0N` — bài giảng: crumbs, header, mục lục phải, sections (theory/code/compare/sim/diagram/exercise/quiz), prev/next.
- `/exam` — thi thử 15 câu ngẫu nhiên từ 68, chấm điểm.
- `/progress` — bảng mastery 8 chương + tổng.

---

## 7. Kiểm tra đã thực hiện

- `node --check` tất cả `js/*.js` và `data/*.js`: **pass**.
- Harness `_check/run.js`: **16 passed, 0 failed** (chạy solution + test bằng Python thật).
- CDP browser test:
  - Sims mount/click hoạt động; quiz nộp/làm lại hoạt động; exam 15 câu; Pyodide chạy thành công và tự đánh dấu hoàn thành.
  - Theme sáng/tối, responsive mobile 390px (không overflow).
- Đã sửa lỗi runtime `setRead is not defined` trong sim `copy` (thiếu khai báo hàm cục bộ).
- Đã sửa inconsistency điểm danh giá trong L00: bảng thành phần (20/10/20/50 = 100%) mâu thuẫn với dòng tóm tắt "Lab = 30%" trên slide — đã ghi chú rõ và cập nhật quiz Q2.
- Đã thêm compare (phản ví dụ) cho L02, L03, L06 (trước đó thiếu).
- Đã sửa typo "Cách thủ tục gom chương trình..." → "Cách tiếp cận thủ tục...".

---

## 8. Hạn chế & việc còn lại (TODO)

1. **Dọn file tạm:** xóa `_txt/`, `_check/`, `_shots/`, `_chrome/`, `_chrome2/` trước khi bàn giao/deploy.
2. **Dừng process nền** (server PID 17344, Chrome debug PID 29732) nếu còn chạy.
3. **Git:** tạo commit đầu tiên cho thư mục `tong_hop` (hiện untracked trong repo `D:/OOP`).
4. **README:** chưa có; có thể thêm hướng dẫn chạy (`python -m http.server 8765`).
5. **L00 quiz Q2** đã đổi sang câu hỏi về bảng grading; kiểm tra lại nếu giảng viên kỳ vọng 70/30.
6. **Mobile:** touch target menu 32px (có thể tăng lên 44px nếu muốn).
7. **Accessibility:** `.view:focus` outline đã bỏ; cân nhắc giữ outline cho keyboard user.
8. **Sim read line:** một số sim (`args`, `self`, `uml`) không dùng `.sim-read` (dùng `.note`/log) — nhất quán nếu muốn.
9. **Offline:** Pyodide cần mạng; offline chỉ xem lời giải.
10. **Exam best 0/15:** nộp bài rỗng vẫn lưu best = 0; có thể bỏ qua lưu nếu chưa trả lời.

---

## 9. Cách chạy

```bash
cd tong_hop
python -m http.server 8765 --bind 127.0.0.1
# mở http://127.0.0.1:8765/
```

Hoặc mở `index.html` trực tiếp (Pyodide có thể bị CORS).

---

## 10. Ghi chú bàn giao

- Không có build step; chỉnh sửa file là hiệu lực ngay (hard reload để tránh cache).
- Nội dung là dữ liệu JS thuần, dễ chỉnh sửa; thêm chương = thêm file `data/lectureNN.js` + đăng ký trong `index.html`.
- Thêm sim = thêm hàm trong `js/sims.js` với key khớp `b.id`.
- Thêm bài tập = thêm object vào `exercises` của chương; test là chuỗi Python `assert`.
- Tiến độ lưu local; xóa bằng `localStorage.removeItem('oop-lab-v1')`.
- Theme: `localStorage.setItem('oop-lab-theme','light'|'dark')`.

---

*Spec này tổng hợp từ lịch sử phát triển trong phiên làm việc; trạng thái kiểm tra cập nhật đến 25/11/2026.*