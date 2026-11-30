window.OOP_DATA.lectures.push({
  id: "01",
  num: "01",
  short: "Python for OOP",
  title: "Python cho lập trình hướng đối tượng",
  en: "Python for OOP",
  blurb: "Trước khi viết class, cần viết hàm và module đủ sạch để class không trở thành mớ hỗn độn. Chương này là PEP 8, tham số, hàm như object, type hint, package và cấu trúc dự án.",
  goals: [
    "Đặt tên, trình bày và viết docstring theo PEP 8 cùng quy ước môn học.",
    "Dùng thành thạo positional, keyword, mặc định, *args, **kwargs và keyword-only.",
    "Truyền hàm như dữ liệu; dùng lambda và key= đúng chỗ.",
    "Đọc và viết type hint; hiểu mypy kiểm tra gì mà runtime không kiểm tra.",
    "Tách module/package và bảo vệ entry point bằng if __name__ == \"__main__\"."
  ],
  sections: [
    {
      id: "pep8",
      kind: "theory",
      title: "PEP 8: tên, bố cục, docstring",
      blocks: [
        { t: "p", html: "Code được đọc nhiều hơn được viết. Quy ước không phải để làm hài lòng linter; nó giảm thời gian đọc, giảm tranh cãi trong nhóm, và làm lỗi lộ ra sớm hơn. Môn học yêu cầu PEP 8 cho mọi bài lab và đồ án." },
        {
          t: "table",
          head: ["Loại tên", "Quy ước", "Ví dụ"],
          rows: [
            ["Biến, hàm, method", "<code>snake_case</code>; hàm là động từ", "<code>total_score</code>, <code>compute_gpa()</code>"],
            ["Class", "<code>PascalCase</code>; danh từ", "<code>Student</code>, <code>BankAccount</code>"],
            ["Hằng module", "<code>UPPER_CASE</code>", "<code>MAX_CREDITS</code>, <code>PI</code>"],
            ["Module (file)", "snake_case ngắn", "<code>fraction.py</code>, <code>bank_account.py</code>"],
            ["Package (thư mục)", "chữ thường ngắn, không gạch dưới", "<code>library</code>, <code>shapes</code>"],
            ["Tên nội bộ", "bắt đầu bằng một gạch dưới", "<code>_balance</code>, <code>_helper()</code>"]
          ]
        },
        { t: "p", html: "Bố cục cơ bản: thụt 4 dấu cách (không tab), dòng tối đa 88 ký tự (mặc định của Ruff), có dấu cách quanh toán tử và sau dấu phẩy, hai dòng trống giữa các định nghĩa cấp module, một dòng giữa các method. Mỗi câu lệnh một dòng; import đặt ở đầu file." },
        { t: "compare", wrongTitle: "Tên và bố cục khó đọc", wrongCode: "def CalcAvg(L):\n    S=0\n    for x in L:\n        S += x\n    return S / len(L)\n\nclass student_record:\n    pass\n\nmaxStudents = 50", wrongNote: "Tên một ký tự, viết hoa tuỳ tiện, class không PascalCase, hằng không UPPER_CASE.", rightTitle: "Tên tự giải thích", rightCode: "MAX_STUDENTS = 50\n\ndef average(scores: list[float]) -> float:\n    total = 0.0\n    for score in scores:\n        total += score\n    return total / len(scores)\n\nclass StudentRecord:\n    pass", rightNote: "Đọc là hiểu; hầu như không cần comment giải thích biến làm gì." },
        { t: "p", html: "Docstring đặt ngay sau <code>def</code>, <code>class</code> hoặc đầu module. Môn học dùng kiểu Google: một dòng tóm tắt, rồi <em>Args</em>, <em>Returns</em>, <em>Raises</em> nếu cần. Docstring mô tả <strong>hàm làm gì</strong>, không phải làm như thế nào." },
        { t: "code", code: "def gcd(a: int, b: int) -> int:\n    \"\"\"Return the greatest common divisor.\n\n    Args:\n        a: First integer.\n        b: Second integer.\n\n    Returns:\n        The largest d > 0 dividing both a and b,\n        or 0 if a == b == 0.\n    \"\"\"\n    a, b = abs(a), abs(b)\n    while b:\n        a, b = b, a % b\n    return a", caption: "Docstring kiểu Google (dùng dấu \"\"\" theo PEP 257) — đọc được bằng help(gcd)." },
        { t: "p", html: "<code>ruff</code> vừa là linter vừa là formatter. Ba lệnh cần nhớ: <code>ruff check .</code> báo lỗi, <code>ruff check --fix .</code> tự sửa phần sửa được, <code>ruff format .</code> định dạng lại. Chạy trước mỗi lần nộp." },
        { t: "code", code: "# grades.py\nimport os\ndef avg(l):\n    return sum(l) / len(l)\n\n# $ ruff check --select E,F --output-format concise grades.py\n# grades.py:2:8: F401 [*] `os` imported but unused\n# grades.py:3:9: E741 Ambiguous variable name: `l`\n# Found 2 errors.\n# [*] 1 fixable with the `--fix` option.", caption: "Ruff chỉ ra import thừa và tên mơ hồ; không tự đoán ý nghĩa." },
        { t: "note", tone: "key", html: "Quy tắc thực dụng: nếu phải viết comment để giải thích <em>tên biến nghĩa là gì</em>, hãy đổi tên. Comment chỉ nên giải thích <em>vì sao</em>, không phải <em>cái gì</em>." }
      ]
    },
    {
      id: "params",
      kind: "theory",
      title: "Tham số: vị trí, keyword, mặc định",
      blocks: [
        { t: "p", html: "Python khớp tham số theo hai cách: theo <strong>thứ tự</strong> (positional) hoặc theo <strong>tên</strong> (keyword). Keyword argument làm lời gọi tự giải thích và cho phép đảo thứ tự." },
        { t: "code", code: "def describe(name: str, age: int, major: str) -> str:\n    return f\"{name} ({age}) - {major}\"\n\nprint(describe(\"An\", 19, \"CS\"))            # An (19) - CS\nprint(describe(major=\"AI\", name=\"Binh\", age=20))  # Binh (20) - AI\nprint(describe(\"Chi\", major=\"IT\", age=18))  # Chi (18) - IT\n\ndescribe(name=\"Dung\", 19, \"CS\")   # SyntaxError: positional after keyword\ndescribe(\"Dung\", 19, age=20)        # TypeError: multiple values for 'age'" },
        { t: "p", html: "Tham số có giá trị mặc định trở thành tuỳ chọn, nhưng phải đứng <em>sau</em> các tham số không mặc định. Kết hợp keyword với mặc định cho phép bỏ qua một tham số giữa mà vẫn đổi tham số sau." },
        { t: "code", code: "def make_email(name: str, domain: str = \"hcmus.edu.vn\",\n               upper: bool = False) -> str:\n    email = f\"{name}@{domain}\"\n    return email.upper() if upper else email\n\nprint(make_email(\"an\"))                    # an@hcmus.edu.vn\nprint(make_email(\"an\", \"fit.hcmus.edu.vn\"))  # an@fit.hcmus.edu.vn\nprint(make_email(\"an\", upper=True))        # AN@HCMUS.EDU.VN" },
        { t: "note", tone: "bad", html: "Giá trị mặc định được tính <strong>một lần</strong>, lúc câu lệnh <code>def</code> chạy — không phải mỗi lần gọi. Vì thế <code>def add(x: int, bag: list[int] = [])</code> là bẫy kinh điển: mọi lần gọi không truyền <code>bag</code> đều dùng chung một list. Dùng <code>None</code> rồi tạo list bên trong. Chi tiết ở chương 04." }
      ]
    },
    {
      id: "args-sim",
      kind: "sim",
      title: "Mô phỏng: một lời gọi, tham số rơi vào đâu",
      blocks: [
        { t: "p", html: "Với chữ ký <code>make_report(title, *lines, sep=\"-\", width=30)</code>, hãy đoán xem mỗi giá trị đi vào tham số nào trước khi bấm. Đây là kỹ năng đọc lỗi <code>TypeError</code> nhanh nhất." },
        { t: "sim", id: "args" }
      ]
    },
    {
      id: "star",
      kind: "theory",
      title: "*args, **kwargs và keyword-only",
      blocks: [
        { t: "p", html: "<code>*args</code> gom các positional argument thừa thành một <strong>tuple</strong>; <code>**kwargs</code> gom các keyword argument thừa thành một <strong>dict</strong>. Tên <code>args</code>/<code>kwargs</code> chỉ là quy ước; điều quan trọng là dấu <code>*</code> và <code>**</code>." },
        { t: "code", code: "def total(*args: float) -> float:\n    return sum(args)\n\ndef show(**kwargs: str) -> None:\n    for key, value in kwargs.items():\n        print(key, \"=\", value)\n\nprint(total())          # 0\nprint(total(1, 2, 3.5)) # 6.5\nshow(name=\"An\", major=\"CS\")" },
        { t: "p", html: "Tham số đứng sau <code>*</code> (hoặc sau <code>*args</code>) là <strong>keyword-only</strong>. Nó buộc lời gọi phải nêu tên, tránh kiểu gọi <code>sort_scores(s, True)</code> không ai đọc được. Tham số trước dấu <code>/</code> là positional-only — hiếm khi cần, chủ yếu gặp ở hàm dựng sẵn như <code>len(obj, /)</code>." },
        { t: "code", code: "def sort_scores(scores: list[float], *,\n                reverse: bool = False) -> list[float]:\n    return sorted(scores, reverse=reverse)\n\nprint(sort_scores([7, 9, 8], reverse=True))  # [9, 8, 7]\nsort_scores([7, 9, 8], True)                  # TypeError\n\ndef power(base: float, exp: int, /) -> float:\n    return base ** exp\n\nprint(power(2, 10))       # 1024\npower(base=2, exp=10)     # TypeError" },
        {
          t: "table",
          head: ["Vị trí trong chữ ký", "Loại", "Cách truyền"],
          rows: [
            ["trước <code>/</code>", "positional-only", "chỉ theo vị trí"],
            ["giữa <code>/</code> và <code>*</code>", "positional hoặc keyword", "cả hai"],
            ["sau <code>*</code> hoặc <code>*args</code>", "keyword-only", "chỉ theo tên"],
            ["sau <code>**kwargs</code>", "không còn", "—"]
          ],
          caption: "Thứ tự cố định: def f(a, b, /, c, d=0, *args, e, f=1, **kwargs)."
        },
        { t: "p", html: "Ở phía lời gọi, <code>*</code> giải nén một sequence thành positional argument, <code>**</code> giải nén một dict thành keyword argument. Đây là hình ảnh gương của phần định nghĩa." },
        { t: "code", code: "def describe(name: str, major: str,\n             school: str = \"HCMUS\") -> str:\n    return f\"{name} - {major} ({school})\"\n\nrow = (\"An\", \"CS\")\ninfo = {\"name\": \"Binh\", \"major\": \"AI\", \"school\": \"VNU\"}\n\nprint(describe(*row))    # An - CS (HCMUS)\nprint(describe(**info))  # Binh - AI (VNU)\n\nscores = [7, 9, 8]\nprint(*scores, sep=\" | \")  # 7 | 9 | 8" },
        { t: "p", html: "Hàm có thể trả nhiều giá trị bằng cách trả một tuple rồi để nơi gọi giải nén. Dùng <code>_</code> cho giá trị không cần. Nếu số giá trị nhiều hơn ba, trả về một object (dataclass) thay vì tuple dài." },
        { t: "code", code: "def min_max(scores: list[float]) -> tuple[float, float]:\n    return min(scores), max(scores)\n\nlow, high = min_max([7.5, 9.0, 6.0])\nprint(low, high)   # 6.0 9.0\n\n_, best = min_max([4, 10])\nprint(best)        # 10" }
      ]
    },
    {
      id: "objects",
      kind: "example",
      title: "Hàm là object: key=, lambda, hàm bậc cao",
      blocks: [
        { t: "p", html: "<code>def</code> tạo một function object rồi gắn nó vào tên. Không có dấu ngoặc thì bạn đang nói về hàm; có ngoặc mới là gọi hàm. Function object có thể gán, lưu trong list/dict, truyền làm tham số, hoặc trả về từ hàm khác." },
        { t: "code", code: "def square(x: int) -> int:\n    return x * x\n\ndef negate(x: int) -> int:\n    return -x\n\nf = square          # không gọi\nprint(f(4))         # 16\nprint(f is square)  # True\n\nops = {\"sq\": square, \"neg\": negate}\nprint(ops[\"sq\"](5))   # 25\nprint(ops[\"neg\"](3))  # -3" },
        { t: "p", html: "Hàm bậc cao nhận hoặc trả về hàm. Ý tưởng này là nền của <em>Strategy pattern</em>: người gọi quyết định <em>làm gì</em>, hàm trung gian quyết định <em>khi nào</em>." },
        { t: "code", code: "from collections.abc import Callable\n\ndef apply_all(func: Callable[[float], float],\n              values: list[float]) -> list[float]:\n    return [func(v) for v in values]\n\ndef curve(score: float) -> float:\n    return min(10.0, score + 1)\n\nprint(apply_all(curve, [6, 9.5, 10]))  # [7, 10.0, 10.0]\nprint(apply_all(abs, [-1.5, 2]))       # [1.5, 2]" },
        { t: "p", html: "<code>lambda params: expression</code> tạo một hàm ẩn danh nhỏ gọn chỉ gồm <strong>một biểu thức</strong> (không statement, không <code>return</code>). Kết hợp với <code>sorted(items, key=f)</code> hoặc <code>list.sort(key=f)</code> để sắp theo <code>f(item)</code> mà không phải đặt tên hàm tạm." },
        { t: "code", code: "nums = [3, -1, 4, -5]\nprint(list(map(lambda x: x * 2, nums)))     # [6, -2, 8, -10]\nprint(list(filter(lambda x: x > 0, nums)))  # [3, 4]\nprint(max(nums, key=lambda x: abs(x)))      # -5\n\nstudents = [(\"An\", 8.5, 20), (\"Binh\", 9.0, 19),\n            (\"Chi\", 8.5, 18)]\n\nby_gpa = sorted(students, key=lambda s: s[1], reverse=True)\nprint([s[0] for s in by_gpa])  # ['Binh', 'An', 'Chi']\n\nby_gpa_age = sorted(students, key=lambda s: (-s[1], s[2]))\nprint([s[0] for s in by_gpa_age])  # ['Binh', 'Chi', 'An']\n\nprint(sorted([\"chi\", \"An\", \"binh\"], key=str.lower))\n# ['An', 'binh', 'chi']", caption: "sorted() trả list mới; list.sort(key=...) sắp tại chỗ." },
        { t: "compare", wrongTitle: "Gán lambda cho tên", wrongCode: "double = lambda x: x * 2  # E731", wrongNote: "Ruff (E731) và PEP 8 khuyên dùng def: có tên, có docstring, có traceback dễ đọc.", rightTitle: "Dùng def cho hàm có tên", rightCode: "def double(x: int) -> int:\n    return x * 2", rightNote: "Chỉ dùng lambda khi truyền ngay một biểu thức ngắn vào key=, map, filter." }
      ]
    },
    {
      id: "types",
      kind: "theory",
      title: "Type hint và mypy",
      blocks: [
        { t: "p", html: "Type hint ghi ý định của lập trình viên ngay trong chữ ký hàm. Python <strong>không kiểm tra</strong> chúng khi chạy và không làm code nhanh hơn; lợi ích đến từ editor và từ công cụ kiểm tra tĩnh như <code>mypy</code>." },
        { t: "code", code: "def average(scores: list[float]) -> float:\n    return sum(scores) / len(scores)\n\nname: str = \"An\"\ncount: int = 0\ngrades: dict[str, float] = {\"OOP\": 9.0}\n\ndef greet(name: str, times: int = 1) -> None:\n    print((\"Hi \" + name + \"! \") * times)" },
        {
          t: "table",
          head: ["Hint", "Ý nghĩa", "Ví dụ"],
          rows: [
            ["<code>int</code>, <code>float</code>, <code>str</code>, <code>bool</code>", "kiểu vô hướng", "<code>3</code>, <code>2.5</code>, <code>\"An\"</code>"],
            ["<code>list[int]</code>", "list các int", "<code>[1, 2, 3]</code>"],
            ["<code>dict[str, float]</code>", "key str, value float", "<code>{\"OOP\": 9.0}</code>"],
            ["<code>tuple[int, int]</code>", "tuple đúng hai int", "<code>(3, 4)</code>"],
            ["<code>int | None</code>", "int hoặc None", "<code>None</code>"],
            ["<code>Callable[[int], str]</code>", "hàm nhận int, trả str", "<code>lambda n: str(n)</code>"],
            ["<code>None</code> (return)", "không trả gì", "<code>print</code>"],
            ["<code>\"Fraction\"</code>", "tên class (forward reference)", "<code>Fraction(1, 2)</code>"],
            ["<code>type Alias = ...</code>", "đặt tên kiểu mới (Python 3.12+)", "<code>type Book = tuple[str, str, int, int]</code>"]
          ],
          caption: "Python 3.12+: dùng generic dựng sẵn list[int], dict[str, float], X | None và câu lệnh type alias."
        },
        { t: "code", code: "# stats.py\ndef average(scores: list[float]) -> float:\n    return sum(scores) / len(scores)\n\ndef find(names: list[str], key: str) -> int:\n    if key in names:\n        return names.index(key)\n    return None\n\navg: int = average([8, 9])\nprint(average(\"8, 9\"))", caption: "Ba lỗi mypy sẽ báo: return None cho int, gán float cho int, truyền str cho list[float]." },
        { t: "p", html: "Chạy <code>mypy stats.py</code> sẽ ra ba lỗi <code>[return-value]</code>, <code>[assignment]</code>, <code>[arg-type]</code> mà không cần chạy code. <code>mypy --strict</code> yêu cầu hint ở mọi nơi — đây là mức môn học dùng cho đồ án." },
        { t: "note", tone: "warn", html: "Type hint không thay thế kiểm tra dữ liệu lúc chạy. Hàm vẫn có thể nhận sai kiểu từ dữ liệu người dùng; invariant vẫn phải kiểm tra bằng <code>if</code> và <code>raise</code>." }
      ]
    },
    {
      id: "modules",
      kind: "theory",
      title: "Module, package, entry point và cấu trúc dự án",
      blocks: [
        { t: "p", html: "Một module là một file <code>.py</code>; tên module là tên file. <code>import</code> chạy module đúng một lần rồi cache lại trong <code>sys.modules</code>. Truy cập tên qua <code>module.name</code> để người đọc biết nó đến từ đâu." },
        { t: "code", code: "# fraction_utils.py\ndef gcd(a: int, b: int) -> int:\n    while b:\n        a, b = b, a % b\n    return abs(a)\n\n# main.py\nimport fraction_utils\n\nprint(fraction_utils.gcd(12, 18))  # 6" },
        { t: "p", html: "Package là thư mục có <code>__init__.py</code>, có thể chứa sub-package. Import tuyệt đối (<code>from library.book import Book</code>) rõ ràng hơn import tương đối và là chuẩn trong dự án môn học. Sắp xếp import: thư viện chuẩn → bên thứ ba → module của mình." },
        {
          t: "table",
          head: ["Cách viết", "Cách gọi", "Lời khuyên"],
          rows: [
            ["<code>import math</code>", "<code>math.sqrt(2)</code>", "Mặc định: rõ tên đến từ đâu"],
            ["<code>from math import sqrt, pi</code>", "<code>sqrt(2)</code>", "Ổn cho vài tên dùng thường xuyên"],
            ["<code>import numpy as np</code>", "<code>np.array(...)</code>", "Chỉ dùng alias phổ biến"],
            ["<code>from library.book import Book</code>", "<code>Book(...)</code>", "Chuẩn cho class trong package"],
            ["<code>from math import *</code>", "<code>sqrt(2)</code>", "Tránh: che nguồn gốc, dễ đè tên"]
          ],
          caption: "Năm kiểu import trong Python (Ruff rule I tự sắp xếp thứ tự nhóm)."
        },
        { t: "code", code: "library/\n    __init__.py\n    book.py          # class Book\n    member.py        # class Member\n    services/\n        __init__.py\n        loan.py      # lend(), give_back()\nmain.py\n\n# main.py\nfrom library.book import Book\nfrom library.member import Member\nfrom library.services import loan\n\nb = Book(\"Clean Code\")\nm = Member(\"An\")\nloan.lend(b, m)" },
        { t: "p", html: "<code>__name__</code> bằng <code>\"__main__\"</code> chỉ khi file được chạy trực tiếp. Nhờ vậy một file vừa dùng được như module, vừa có entry point mà không chạy code khi bị import." },
        { t: "code", code: "# fraction_utils.py\ndef gcd(a: int, b: int) -> int:\n    while b:\n        a, b = b, a % b\n    return abs(a)\n\ndef main() -> None:\n    print(\"gcd(12, 18) =\", gcd(12, 18))\n\nif __name__ == \"__main__\":\n    main()", caption: "python fraction_utils.py in kết quả; import fraction_utils thì không in gì." },
        { t: "p", html: "Cấu trúc dự án môn học nên tách <code>src/</code>, package, entry point <code>main.py</code> và <code>tests/</code>. <code>main.py</code> chỉ nối các object lại; mỗi module chứa một class hoặc vài class liên quan." },
        { t: "code", code: "library_app/\n    pyproject.toml     # name, deps, ruff, mypy\n    README.md\n    src/\n        library/\n            __init__.py\n            book.py\n            member.py\n            library.py\n        main.py        # entry point\n    tests/\n        test_book.py\n        test_library.py", caption: "pyproject.toml: requires-python = \">=3.12\", line-length = 88, mypy strict = true." },
        { t: "note", tone: "key", html: "Ba dấu hiệu thiết kế module tốt: <strong>(1)</strong> import không gây tác dụng phụ, <strong>(2)</strong> không có vòng import, <strong>(3)</strong> chạy <code>python -c \"import main\"</code> không in gì. Bài tập Hotel Booking của chương 02 dùng đúng tiêu chí này." }
      ]
    }
  ],
  exercises: [
    {
      id: "stats",
      title: "stats(*args): thống kê điểm",
      file: "stats.py",
      brief: "Viết hàm nhận số lượng điểm bất kỳ, trả về bộ ba (thấp nhất, cao nhất, trung bình) và từ chối dữ liệu sai.",
      tasks: [
        "Chữ ký: <code>def stats(*scores: float) -> tuple[float, float, float]</code>.",
        "Trả về <code>(min, max, trung bình)</code>; trung bình làm tròn 2 chữ số bằng <code>round()</code>.",
        "Không có điểm nào → <code>ValueError(\"at least one score is required\")</code>.",
        "Điểm ngoài khoảng 0..10 → <code>ValueError(f\"invalid score: {score}\")</code>.",
        "Gọi được với list bằng giải nén: <code>stats(*my_list)</code>.",
        "Có docstring cho module và hàm."
      ],
      expected: "stats(8, 6.5, 9.5, 7)  → (6.5, 9.5, 7.75)\nstats(10)             → (10, 10, 10.0)\nstats(*[5.5, 9])      → (5.5, 9, 7.25)\nstats()               → ValueError\nstats(8, 11)          → ValueError: invalid score: 11",
      starter: "\"\"\"Statistics helpers for the OOP course.\"\"\"\n\n\ndef stats(*scores: float) -> tuple[float, float, float]:\n    \"\"\"Return (lowest, highest, average) of the given scores.\"\"\"\n    # TODO: validate, then compute\n    ...\n",
      tests: "assert stats(8, 6.5, 9.5, 7) == (6.5, 9.5, 7.75), stats(8, 6.5, 9.5, 7)\nassert stats(10) == (10, 10, 10.0), stats(10)\nassert stats(*[5.5, 9]) == (5.5, 9, 7.25)\n\ntry:\n    stats()\nexcept ValueError as err:\n    assert 'at least one score' in str(err), str(err)\nelse:\n    raise AssertionError('stats() phai nem ValueError')\n\ntry:\n    stats(8, 11)\nexcept ValueError as err:\n    assert 'invalid score: 11' in str(err), str(err)\nelse:\n    raise AssertionError('diem 11 phai bi tu choi')\n\ntry:\n    stats(-1, 5)\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('diem am phai bi tu choi')\n",
      solution: "\"\"\"Statistics helpers for the OOP course.\"\"\"\n\n\ndef stats(*scores: float) -> tuple[float, float, float]:\n    \"\"\"Return (lowest, highest, average) of the given scores.\"\"\"\n    if not scores:\n        raise ValueError(\"at least one score is required\")\n    for score in scores:\n        if not 0 <= score <= 10:\n            raise ValueError(f\"invalid score: {score}\")\n    average = round(sum(scores) / len(scores), 2)\n    return min(scores), max(scores), average\n",
      hint: "Kiểm tra từng score trong một vòng lặp trước khi tính. <code>min/max/sum</code> đều nhận tuple trực tiếp. Đừng quên <code>round(..., 2)</code>."
    },
    {
      id: "books",
      title: "Sắp xếp sách bằng key=",
      file: "books.py",
      brief: "Dùng <code>sorted(key=...)</code> để sắp sách theo ba tiêu chí khác nhau, không sửa list đầu vào.",
      tasks: [
        "Khai báo <code>type Book = tuple[str, str, int, int]</code> cho (title, author, year, borrow_count).",
        "<code>by_title(books)</code>: tiêu đề A → Z.",
        "<code>newest_first(books)</code>: năm mới nhất trước.",
        "<code>most_borrowed(books)</code>: số lượt mượn giảm dần, bằng nhau thì tiêu đề A → Z. Chỉ dùng một tuple key, không dùng <code>reverse=</code>.",
        "Mỗi hàm nhận và trả <code>list[Book]</code>, không làm thay đổi list truyền vào.",
        "<code>titles(books) -> list[str]</code> chỉ trả về tiêu đề."
      ],
      expected: "Beloved, Dune, Emma, Ivanhoe\nBeloved, Dune, Ivanhoe, Emma\nEmma, Dune, Ivanhoe, Beloved\n('Dune', 'Herbert', 1965, 12)",
      starter: "type Book = tuple[str, str, int, int]\n\nBOOKS: list[Book] = [\n    (\"Dune\", \"Herbert\", 1965, 12),\n    (\"Emma\", \"Austen\", 1815, 30),\n    (\"Ivanhoe\", \"Scott\", 1819, 12),\n    (\"Beloved\", \"Morrison\", 1987, 7),\n]\n\n\ndef by_title(books: list[Book]) -> list[Book]:\n    ...\n\n\ndef newest_first(books: list[Book]) -> list[Book]:\n    ...\n\n\ndef most_borrowed(books: list[Book]) -> list[Book]:\n    ...\n\n\ndef titles(books: list[Book]) -> list[str]:\n    ...\n",
      tests: "BOOKS = [\n    ('Dune', 'Herbert', 1965, 12),\n    ('Emma', 'Austen', 1815, 30),\n    ('Ivanhoe', 'Scott', 1819, 12),\n    ('Beloved', 'Morrison', 1987, 7),\n]\nassert titles(by_title(BOOKS)) == ['Beloved', 'Dune', 'Emma', 'Ivanhoe']\nassert titles(newest_first(BOOKS)) == ['Beloved', 'Dune', 'Ivanhoe', 'Emma']\nassert titles(most_borrowed(BOOKS)) == ['Emma', 'Dune', 'Ivanhoe', 'Beloved']\nassert BOOKS[0] == ('Dune', 'Herbert', 1965, 12), 'input list must not change'\n\nother = [\n    ('B', 'x', 2000, 5),\n    ('A', 'y', 2001, 5),\n    ('C', 'z', 1999, 9),\n]\nassert titles(by_title(other)) == ['A', 'B', 'C']\nassert titles(newest_first(other)) == ['A', 'B', 'C']\nassert titles(most_borrowed(other)) == ['C', 'A', 'B']\n",
      solution: "type Book = tuple[str, str, int, int]\n\nBOOKS: list[Book] = [\n    (\"Dune\", \"Herbert\", 1965, 12),\n    (\"Emma\", \"Austen\", 1815, 30),\n    (\"Ivanhoe\", \"Scott\", 1819, 12),\n    (\"Beloved\", \"Morrison\", 1987, 7),\n]\n\n\ndef by_title(books: list[Book]) -> list[Book]:\n    return sorted(books, key=lambda book: book[0])\n\n\ndef newest_first(books: list[Book]) -> list[Book]:\n    return sorted(books, key=lambda book: -book[2])\n\n\ndef most_borrowed(books: list[Book]) -> list[Book]:\n    return sorted(books, key=lambda book: (-book[3], book[0]))\n\n\ndef titles(books: list[Book]) -> list[str]:\n    return [book[0] for book in books]\n",
      hint: "Một tuple key được so sánh từng phần tử. <code>(-borrow_count, title)</code> vừa đảo chiều số lượt mượn vừa giữ tiêu đề tăng dần."
    },
    {
      id: "report",
      title: "make_report: tham số keyword-only",
      file: "report.py",
      brief: "Viết hàm tạo báo cáo văn bản có tiêu đề canh giữa và các dòng nội dung, với <code>sep</code> và <code>width</code> là keyword-only.",
      tasks: [
        "Chữ ký: <code>def make_report(title: str, *lines: str, sep: str = \"-\", width: int = 30) -> str</code>.",
        "Dòng đầu: <code>f\" {title} \".center(width, sep)</code>. Mỗi line một dòng, cuối cùng là <code>sep * width</code>.",
        "Các dòng nối bằng <code>\"\\n\"</code>, không có newline ở cuối.",
        "<code>len(sep) != 1</code> hoặc <code>width &lt; len(title) + 2</code> → <code>ValueError</code>.",
        "Gọi được với line positional, với list giải nén + keyword, và với không line nào."
      ],
      expected: "----------- Week 1 -----------\nOOP intro\nPython for OOP\n------------------------------\n\n***** TODO *****\nLab 1\nQuiz\n****************",
      starter: "def make_report(title: str, *lines: str, sep: str = \"-\",\n                width: int = 30) -> str:\n    ...\n",
      tests: "out = make_report('Week 1', 'OOP intro', 'Python for OOP')\nassert out.splitlines() == [\n    '----------- Week 1 -----------',\n    'OOP intro',\n    'Python for OOP',\n    '------------------------------',\n], out.splitlines()\n\ntodo = ['Lab 1', 'Quiz']\nout = make_report('TODO', *todo, sep='*', width=16)\nassert out.splitlines() == [\n    '***** TODO *****',\n    'Lab 1',\n    'Quiz',\n    '****************',\n], out.splitlines()\n\nout = make_report('Empty', width=12)\nassert out.splitlines() == ['-- Empty ---', '------------'], out.splitlines()\n\nout = make_report('T', 'x', '*')\nassert out.splitlines()[1] == 'x', 'line positional phai duoc giu'\nassert out.splitlines()[-1] == '-' * 30\n\ntry:\n    make_report('Abcdef', sep='--')\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('sep dai 2 phai ValueError')\n\ntry:\n    make_report('Abcdef', width=5)\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('width qua nho phai ValueError')\n",
      solution: "def make_report(title: str, *lines: str, sep: str = \"-\",\n                width: int = 30) -> str:\n    \"\"\"Build a centred text report.\"\"\"\n    if len(sep) != 1:\n        raise ValueError(\"sep must be one character\")\n    if width < len(title) + 2:\n        raise ValueError(\"width is too small for the title\")\n    head = f\" {title} \".center(width, sep)\n    body = list(lines)\n    return \"\\n\".join([head, *body, sep * width])\n",
      hint: "<code>*lines</code> biến các tham số sau title thành tuple. <code>str.center</code> tự thêm ký tự hai bên. Nối bằng một list rồi <code>\"\\n\".join</code> để tránh newline thừa ở cuối."
    }
  ],
  quiz: [
    {
      type: "mcq",
      ref: "pep8",
      q: "Tên class nào đúng quy ước PEP 8?",
      options: ["<code>student_record</code>", "<code>StudentRecord</code>", "<code>studentRecord</code>", "<code>STUDENT_RECORD</code>"],
      answer: 1,
      why: "Class dùng PascalCase (CapWords) và là danh từ: StudentRecord. snake_case dành cho biến/hàm, UPPER_CASE cho hằng module."
    },
    {
      type: "mcq",
      ref: "star",
      q: "Trong chữ ký <code>def f(a, b=1, *args, c, **kwargs)</code>, tham số nào là keyword-only?",
      options: ["<code>a</code>", "<code>b</code>", "<code>c</code>", "<code>args</code>"],
      answer: 2,
      why: "Mọi tham số đứng sau <code>*args</code> (hoặc sau dấu <code>*</code> trần) là keyword-only. <code>c</code> bắt buộc phải truyền bằng <code>c=...</code>."
    },
    {
      type: "mcq",
      ref: "params",
      q: "Đoạn code sau in ra gì?",
      code: "def add(x, bag=[]):\n    bag.append(x)\n    return bag\n\nprint(add(1))\nprint(add(2))",
      options: ["[1] rồi [2]", "[1] rồi [1, 2]", "[] rồi []", "TypeError"],
      answer: 1,
      why: "Giá trị mặc định <code>[]</code> được tạo một lần khi <code>def</code> chạy. Cả hai lời gọi dùng chung list, nên lần hai in [1, 2]. Đây là lý do phải dùng <code>None</code>."
    },
    {
      type: "mcq",
      ref: "objects",
      q: "Với <code>students = [(\"An\", 8.5, 20), (\"Binh\", 9.0, 19), (\"Chi\", 8.5, 18)]</code>, thứ tự tên sau <code>sorted(students, key=lambda s: (-s[1], s[2]))</code> là:",
      options: ["An, Binh, Chi", "Binh, An, Chi", "Binh, Chi, An", "Chi, Binh, An"],
      answer: 2,
      why: "GPA giảm dần: Binh 9.0 trước. Hai người 8.5 bằng nhau nên xét tuổi tăng dần: Chi 18 trước An 20."
    },
    {
      type: "mcq",
      ref: "types",
      q: "Type hint trong Python có tác dụng gì khi chạy chương trình?",
      options: [
        "Tự ép kiểu dữ liệu về đúng hint.",
        "Ném TypeError nếu truyền sai kiểu.",
        "Không kiểm tra gì; chỉ hỗ trợ editor, mypy và người đọc.",
        "Làm chương trình chạy nhanh hơn."
      ],
      answer: 2,
      why: "Python bỏ qua annotation lúc runtime. Việc kiểm tra là của công cụ tĩnh như mypy; kiểm tra dữ liệu thật vẫn phải viết bằng if/raise."
    },
    {
      type: "mcq",
      ref: "modules",
      q: "Khi chạy <code>python fraction_utils.py</code>, giá trị của <code>__name__</code> trong module là gì?",
      options: ["<code>\"fraction_utils\"</code>", "<code>\"__main__\"</code>", "<code>\"__init__\"</code>", "<code>None</code>"],
      answer: 1,
      why: "File chạy trực tiếp có <code>__name__ == \"__main__\"</code>. Khi bị import, <code>__name__</code> là tên module, nên khối <code>if __name__ == \"__main__\"</code> không chạy."
    },
    {
      type: "mcq",
      ref: "star",
      q: "<code>def total(*args)</code> nhận <code>args</code> là kiểu gì?",
      options: ["list", "tuple", "dict", "set"],
      answer: 1,
      why: "<code>*args</code> luôn là tuple; <code>**kwargs</code> mới là dict. Vì tuple bất biến, hàm không nên cố sửa <code>args</code>."
    },
    {
      type: "mcq",
      ref: "params",
      q: "Lời gọi nào hợp lệ với <code>def describe(name, major, school=\"HCMUS\")</code>?",
      options: [
        "<code>describe(*(\"An\", \"CS\"))</code>",
        "<code>describe(**{\"name\": \"An\"})</code>",
        "<code>describe(\"An\", school=\"X\", \"CS\")</code>",
        "<code>describe(name=\"An\", \"CS\")</code>"
      ],
      answer: 0,
      why: "Giải nén tuple cung cấp hai positional argument. Ba đáp án còn lại lỗi vì thiếu <code>major</code> hoặc đặt positional sau keyword (SyntaxError)."
    },
    {
      type: "input",
      ref: "star",
      q: "Kết quả in ra của đoạn code sau?",
      code: "scores = [7, 9, 8]\nprint(*scores, sep=\" | \")",
      accept: ["7 | 9 | 8", "7|9|8"],
      placeholder: "nhập đúng chuỗi in ra",
      why: "<code>*scores</code> giải nén list thành ba positional argument; <code>sep</code> quyết định chuỗi nối giữa chúng."
    }
  ]
});
