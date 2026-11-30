window.OOP_DATA.lectures.push({
  id: "06",
  num: "06",
  short: "Special methods",
  title: "Special methods và vòng lặp",
  en: "Special Methods and Iteration",
  blurb: "Special method là hợp đồng giữa class của bạn và cú pháp Python. Viết đúng chúng thì object in được, so sánh được, cộng được, đếm được và lặp được như kiểu dựng sẵn — với ngữ nghĩa do bạn quyết định.",
  goals: [
    "Đọc bảng data model và biết cú pháp nào gọi method nào.",
    "Viết __repr__/__str__, __eq__, __hash__ nhất quán.",
    "Cài đặt so sánh, toán tử, reflected method và trả NotImplemented đúng chỗ.",
    "Làm container với __len__, __getitem__, __contains__, __bool__.",
    "Phân biệt iterable và iterator; viết iterator class và generator."
  ],
  sections: [
    {
      id: "model",
      kind: "theory",
      title: "Python data model: cú pháp là lời gọi method",
      blocks: [
        { t: "p", html: "Khi bạn viết <code>len(x)</code>, Python tìm <code>x.__len__()</code>. Khi viết <code>a + b</code>, Python tìm <code>a.__add__(b)</code>. Đây là lý do class tự viết có thể hoạt động giống kiểu dựng sẵn: bạn chỉ cần cài đặt đúng tên method trong hợp đồng." },
        {
          t: "table",
          head: ["Bạn viết", "Python gọi", "Chủ đề"],
          rows: [
            ["<code>print(x)</code>, <code>str(x)</code>, <code>f\"{x}\"</code>", "<code>x.__str__()</code>", "văn bản"],
            ["<code>repr(x)</code>, list/REPL", "<code>x.__repr__()</code>", "văn bản"],
            ["<code>a == b</code>, <code>hash(a)</code>", "<code>a.__eq__(b)</code>, <code>a.__hash__()</code>", "bằng nhau"],
            ["<code>a &lt; b</code>", "<code>a.__lt__(b)</code>", "so sánh"],
            ["<code>a + b</code>, <code>a * b</code>", "<code>a.__add__(b)</code>, <code>a.__mul__(b)</code>", "toán tử"],
            ["<code>bool(x)</code>, <code>len(x)</code>", "<code>x.__bool__()</code>, <code>x.__len__()</code>", "chân trị, kích thước"],
            ["<code>x[i]</code>, <code>v in x</code>", "<code>x.__getitem__(i)</code>, <code>x.__contains__(v)</code>", "container"],
            ["<code>for v in x:</code>", "<code>iter(x)</code> → <code>x.__iter__()</code>", "vòng lặp"]
          ],
          caption: "Học thuộc bảng này là học được một nửa chương."
        },
        { t: "code", code: "print(len(\"abc\"))          # 3\nprint(\"abc\".__len__())      # 3\nprint(1 + 2)                # 3\nprint((1).__add__(2))       # 3\nprint([1, 2] == [1, 2])     # True\nprint([1, 2].__eq__([1, 2]))  # True" },
        { t: "note", tone: "key", html: "Đừng gọi dunder trực tiếp trong code thường. Hãy viết <code>len(x)</code>, <code>x + y</code> để Python xử lý fallback và reflected method đúng luật. Gọi tay <code>x.__add__</code> sẽ bỏ qua các bước đó." }
      ]
    },
    {
      id: "text",
      kind: "theory",
      title: "__repr__ và __str__",
      blocks: [
        { t: "p", html: "<code>__repr__</code> phải rõ ràng cho lập trình viên, lý tưởng là biểu thức Python tạo lại object. <code>__str__</code> dành cho người dùng; nếu thiếu, Python fallback về <code>__repr__</code>. REPL hiển thị biểu thức bằng <code>__repr__</code>, và container luôn dùng <code>__repr__</code> cho từng phần tử." },
        { t: "code", code: "class Fraction:\n    def __init__(self, num: int, den: int = 1) -> None:\n        self.num, self.den = num, den\n\n    def __repr__(self) -> str:\n        return f\"Fraction({self.num}, {self.den})\"\n\n    def __str__(self) -> str:\n        return f\"{self.num}/{self.den}\"\n\nf = Fraction(1, 2)\nprint(f)              # 1/2\nprint(repr(f))       # Fraction(1, 2)\nprint([f])           # [Fraction(1, 2)]\nprint(f\"{f!r} = {f}\")  # Fraction(1, 2) = 1/2" },
        { t: "note", tone: "key", html: "Luôn viết <code>__repr__</code>. Nếu chỉ viết <code>__str__</code>, list, dict và traceback vẫn hiện <code>&lt;__main__.Fraction object at 0x...&gt;</code>." }
      ]
    },
    {
      id: "eqhash",
      kind: "theory",
      title: "__eq__ và __hash__ phải đi cùng nhau",
      blocks: [
        { t: "p", html: "Mặc định <code>==</code> so sánh identity. Định nghĩa <code>__eq__</code> để so sánh giá trị. Tham số nên là <code>object</code>; nếu không biết kiểu kia, trả <code>NotImplemented</code> để Python thử phía còn lại rồi mới fallback identity." },
        { t: "code", code: "class Fraction:\n    ...\n    def __eq__(self, other: object) -> bool:\n        if not isinstance(other, Fraction):\n            return NotImplemented\n        # giả sử __init__ đã tối giản và chuẩn hoá dấu\n        return self.num == other.num and self.den == other.den\n\nprint(Fraction(1, 2) == Fraction(2, 4))  # True\nprint(Fraction(1, 2) != Fraction(1, 3))  # True\nprint(Fraction(1, 2) == \"1/2\")           # False" },
        { t: "p", html: "Set và dict tìm object bằng <strong>hash trước, rồi xác nhận bằng ==</strong>. Quy tắc: nếu <code>a == b</code> thì <code>hash(a) == hash(b)</code>. Khi bạn định nghĩa <code>__eq__</code>, Python đặt <code>__hash__ = None</code>, object trở nên unhashable — đây là bảo vệ có chủ đích." },
        { t: "code", code: "# Fraction có __eq__ như trên, chưa có __hash__\nf = Fraction(1, 2)\nprint(f.__hash__)  # None\ns = {f}            # TypeError: unhashable type: 'Fraction'" },
        { t: "compare", wrongTitle: "Hash theo identity", wrongCode: "class Fraction:\n    def __eq__(self, other: object) -> bool:\n        ...  # so sánh giá trị\n\n    def __hash__(self) -> int:\n        return id(self)\n\na, b = Fraction(1, 2), Fraction(2, 4)\nprint(a == b)              # True\nprint(hash(a) == hash(b))  # False\nprint(len({a, b}))         # 2  ← sai", wrongNote: "Hai object bằng nhau nhưng hash khác nhau, nên set/dict không gộp chúng. Đây là lý do Python đặt __hash__ = None thay vì tự sinh hash.", rightTitle: "Hash theo đúng field của eq", rightCode: "class Fraction:\n    ...\n    def __hash__(self) -> int:\n        return hash((self.num, self.den))\n\na, b = Fraction(1, 2), Fraction(2, 4)\nprint(hash(a) == hash(b))  # True\nprint(len({a, b}))         # 1\nprint({a: \"half\"}[b])      # half", rightNote: "Hash dùng đúng các field bất biến tham gia so sánh; object bằng nhau nằm cùng bucket và được xác nhận bằng ==." },
        { t: "sim", id: "eqhash" },
        { t: "p", html: "Sửa bằng cách hash đúng các field tham gia <code>__eq__</code>, và chỉ hash giá trị bất biến. Nếu object thay đổi sau khi được bỏ vào set, hash cũ không còn trỏ đúng bucket — object “biến mất” khỏi set." },
        { t: "code", code: "class Fraction:\n    ...\n    def __hash__(self) -> int:\n        return hash((self.num, self.den))\n\na, b = Fraction(1, 2), Fraction(2, 4)\nprint(hash(a) == hash(b))            # True\nprint(len({a, b}))                   # 1\nnames = {Fraction(1, 2): \"half\"}\nprint(names[Fraction(2, 4)])         # half" },
        { t: "note", tone: "warn", html: "Đừng hash <code>id(self)</code> nếu đã định nghĩa <code>__eq__</code> theo giá trị: hai object bằng nhau sẽ có hash khác nhau, làm hỏng set/dict. Cũng đừng định nghĩa <code>__eq__</code> trên object mutable rồi dùng làm key." }
      ]
    },
    {
      id: "ops",
      kind: "theory",
      title: "So sánh và toán tử",
      blocks: [
        { t: "p", html: "<code>&lt;</code> gọi <code>__lt__</code>. <code>sorted</code>, <code>min</code>, <code>max</code> chỉ cần <code>&lt;</code>. Nhưng <code>&lt;=</code> không tự suy ra từ <code>&lt;</code> và <code>==</code>; hãy dùng <code>@total_ordering</code> cùng <code>__eq__</code> và một phép so sánh, hoặc viết đủ bốn method." },
        { t: "code", code: "from functools import total_ordering\n\n@total_ordering\nclass Fraction:\n    ...\n    def __eq__(self, other: object) -> bool:\n        if not isinstance(other, Fraction):\n            return NotImplemented\n        return self.num * other.den == other.num * self.den\n\n    def __lt__(self, other: object) -> bool:\n        if not isinstance(other, Fraction):\n            return NotImplemented\n        return self.num * other.den < other.num * self.den\n\nfs = [Fraction(2, 3), Fraction(1, 4), Fraction(1, 2)]\nprint(sorted(fs))                    # [1/4, 1/2, 2/3]\nprint(max(fs))                       # 2/3\nprint(Fraction(1, 2) >= Fraction(1, 3))  # True" },
        { t: "p", html: "Toán tử số học trả về object <strong>mới</strong>, không sửa self hay other. <code>Fraction.__init__</code> chuẩn hoá mọi kết quả, nên <code>a + b</code> luôn tối giản. Thứ tự ưu tiên của Python vẫn áp dụng bình thường." },
        { t: "code", code: "class Fraction:\n    ...\n    def __add__(self, other: \"Fraction\") -> \"Fraction\":\n        n = self.num * other.den + other.num * self.den\n        return Fraction(n, self.den * other.den)\n\n    def __mul__(self, other: \"Fraction\") -> \"Fraction\":\n        return Fraction(self.num * other.num, self.den * other.den)\n\n    def __neg__(self) -> \"Fraction\":\n        return Fraction(-self.num, self.den)\n\na, b = Fraction(1, 2), Fraction(1, 3)\nprint(a + b)      # 5/6\nprint(a * b)      # 1/6\nprint(-a)         # -1/2\nprint(a + b * a)  # 2/3" },
        {
          t: "table",
          head: ["Toán tử", "Method", "Reflected", "In-place"],
          rows: [
            ["<code>a + b</code>", "<code>__add__</code>", "<code>__radd__</code>", "<code>__iadd__</code>"],
            ["<code>a - b</code>", "<code>__sub__</code>", "<code>__rsub__</code>", "<code>__isub__</code>"],
            ["<code>a * b</code>", "<code>__mul__</code>", "<code>__rmul__</code>", "<code>__imul__</code>"],
            ["<code>a / b</code>", "<code>__truediv__</code>", "<code>__rtruediv__</code>", "<code>__itruediv__</code>"],
            ["<code>a // b</code>, <code>a % b</code>", "<code>__floordiv__</code>, <code>__mod__</code>", "<code>__rfloordiv__</code>, <code>__rmod__</code>", "…"],
            ["<code>a ** b</code>", "<code>__pow__</code>", "<code>__rpow__</code>", "<code>__ipow__</code>"],
            ["<code>-a</code>, <code>+a</code>, <code>abs(a)</code>", "<code>__neg__</code>, <code>__pos__</code>, <code>__abs__</code>", "—", "—"]
          ]
        },
        { t: "p", html: "Khi <code>a + b</code> chạy: Python gọi <code>a.__add__(b)</code>. Nếu trả <code>NotImplemented</code> (hoặc không có), thử <code>b.__radd__(a)</code>. Nếu vẫn không xong, mới ném <code>TypeError</code>. Vì thế đừng tự ném TypeError trong <code>__add__</code> — hãy trả <code>NotImplemented</code>. Với phép gán cộng dồn <code>a += b</code>, nếu không định nghĩa <code>__iadd__</code>, Python tự fallback thành <code>a = a + b</code> — rất hợp với object immutable như <code>Fraction</code>." },
        { t: "code", code: "2 + Fraction(1, 2)\n# int.__add__ trả NotImplemented\n# → Fraction(1, 2).__radd__(2)\n\nclass Fraction:\n    ...\n    def __add__(self, other: object) -> \"Fraction\":\n        if isinstance(other, int):\n            other = Fraction(other)\n        if not isinstance(other, Fraction):\n            return NotImplemented\n        return Fraction(self.num * other.den + other.num * self.den,\n                        self.den * other.den)\n\n    def __radd__(self, other: object) -> \"Fraction\":\n        return self + other        # phép cộng giao hoán\n\nh = Fraction(1, 2)\nprint(h + 1)        # 3/2\nprint(1 + h)        # 3/2\nprint(sum([h, h, h]))  # 3/2 — sum bắt đầu từ 0\nh + \"x\"             # TypeError" },
        { t: "note", tone: "info", html: "Reflected method chỉ được thử khi hai toán hạng khác kiểu. Vì <code>sum()</code> bắt đầu bằng <code>0</code>, cài <code>__radd__</code> để hỗ trợ cộng với int còn giúp class tự nhiên dùng được với <code>sum</code>." },
        { t: "p", html: "<code>__bool__</code> quyết định truth value; nếu thiếu, Python dùng <code>len(x) != 0</code>. <code>__len__</code> phải trả int ≥ 0. Với container rỗng, hãy để <code>bool</code> trả False như list/str." },
        { t: "code", code: "class Fraction:\n    ...\n    def __bool__(self) -> bool:\n        return self.num != 0\n\nclass Playlist:\n    def __init__(self) -> None:\n        self._songs: list[str] = []\n\n    def __len__(self) -> int:\n        return len(self._songs)\n\nprint(bool(Fraction(0, 5)))  # False\np = Playlist()\nprint(len(p), bool(p))       # 0 False\nif not p:\n    print(\"empty playlist\")" }
      ]
    },
    {
      id: "container",
      kind: "theory",
      title: "Container protocol",
      blocks: [
        { t: "p", html: "Một container tự viết có thể hỗ trợ <code>len(c)</code>, <code>c[i]</code> và <code>x in c</code> mà không lộ list bên trong. Chỉ cần cài <code>__len__</code>, <code>__getitem__</code>, <code>__contains__</code>." },
        { t: "code", code: "class Course:\n    def __init__(self, name: str) -> None:\n        self.name = name\n        self._students: list[str] = []\n\n    def enroll(self, student: str) -> None:\n        if student not in self._students:\n            self._students.append(student)\n\n    def __len__(self) -> int:\n        return len(self._students)\n\n    def __getitem__(self, i: int) -> str:\n        return self._students[i]\n\n    def __contains__(self, student: str) -> bool:\n        return student in self._students\n\noop = Course(\"OOP\")\nfor st in [\"An\", \"Binh\", \"Chi\", \"An\"]:\n    oop.enroll(st)\nprint(len(oop))          # 3\nprint(oop[0], oop[-1])   # An Chi\nprint(\"Binh\" in oop)     # True" },
        { t: "p", html: "<code>__getitem__</code> còn khiến object lặp được bằng giao thức cũ (gọi chỉ số 0, 1, 2… đến IndexError). Nhưng cách hiện đại và rõ ràng hơn là cài <code>__iter__</code>." },
        { t: "note", tone: "warn", html: "Nếu chỉ cài <code>__getitem__</code>, <code>for</code> vẫn chạy nhưng không có khái niệm iterator riêng, không hỗ trợ <code>next()</code>, và dễ tạo hành vi khó đoán. Với container mới, hãy cài <code>__iter__</code>." }
      ]
    },
    {
      id: "iter",
      kind: "theory",
      title: "Iterable, iterator và generator",
      blocks: [
        { t: "p", html: "<code>for x in nums</code> thực hiện: <code>it = iter(nums)</code>, rồi gọi <code>next(it)</code> liên tục; khi <code>StopIteration</code> được ném, vòng lặp dừng. <strong>Iterable</strong> có <code>__iter__</code> trả iterator mới. <strong>Iterator</strong> có <code>__next__</code> và <code>__iter__</code> trả chính nó; nó giữ vị trí và chỉ dùng được một lần." },
        { t: "code", code: "nums = [10, 20]\nit = iter(nums)\nprint(next(it))  # 10\nprint(next(it))  # 20\nprint(next(it))  # StopIteration" },
        { t: "code", code: "class Countdown:\n    def __init__(self, start: int) -> None:\n        self.current = start\n\n    def __iter__(self) -> \"Countdown\":\n        return self\n\n    def __next__(self) -> int:\n        if self.current <= 0:\n            raise StopIteration\n        self.current -= 1\n        return self.current + 1\n\nprint(list(Countdown(3)))  # [3, 2, 1]\nc = Countdown(2)\nprint(list(c), list(c))    # [2, 1] [] — iterator đã cạn" },
        { t: "sim", id: "iter" },
        {
          t: "table",
          head: ["Đặc điểm", "Iterable", "Iterator"],
          rows: [
            ["Phương thức", "<code>__iter__()</code>", "<code>__next__()</code>, <code>__iter__()</code> trả self"],
            ["Ví dụ", "list, str, dict, range, Course", "<code>iter([1, 2])</code>, file, generator"],
            ["Lặp nhiều lần", "có — mỗi lần một iterator mới", "không — cạn là hết"],
            ["Nhớ vị trí", "không", "có"],
            ["Một container nên là", "iterable", "không (trừ khi cố ý)"]
          ]
        },
        { t: "p", html: "Generator là cách viết iterator ngắn nhất: hàm có <code>yield</code> tự trả generator, tự ném <code>StopIteration</code> khi kết thúc, và giữ state giữa các lần gọi. Với dãy vô hạn, generator là lựa chọn duy nhất hợp lý." },
        { t: "code", code: "from itertools import islice\n\ndef fibonacci():\n    a, b = 0, 1\n    while True:\n        yield a\n        a, b = b, a + b\n\nprint(list(islice(fibonacci(), 10)))\n# [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]\n\nevens = (x for x in fibonacci() if x % 2 == 0)\nprint(list(islice(evens, 5)))  # [0, 2, 8, 34, 144]\nprint(next(x for x in fibonacci() if x > 1000))  # 1597" },
        { t: "code", code: "from collections.abc import Iterator\n\nclass Course:\n    def __init__(self, students: list[str]) -> None:\n        self._students = list(students)\n\n    def __iter__(self) -> Iterator[str]:\n        for student in self._students:\n            yield student\n\nc = Course([\"An\", \"Binh\"])\nprint(list(c), list(c))  # ['An', 'Binh'] ['An', 'Binh']", caption: "Viết __iter__ bằng yield: mỗi vòng for tự động nhận một generator mới." },
        { t: "p", html: "Thư viện chuẩn có sẵn nhiều container hữu ích: <code>namedtuple</code> cho bản ghi nhỏ, <code>defaultdict</code> cho giá trị mặc định, <code>Counter</code> để đếm, <code>deque</code> cho hàng đợi hai đầu. <code>collections.abc</code> cung cấp <code>Iterable</code>, <code>Iterator</code>, <code>Sequence</code>, <code>Mapping</code> để dùng trong type hint." },
        { t: "code", code: "from collections import Counter, defaultdict, deque, namedtuple\n\nPoint = namedtuple(\"Point\", \"x y\")\nprint(Point(1, 2).x)              # 1\n\ncounts = Counter(\"abracadabra\")\nprint(counts[\"a\"])                # 5\n\nby_author = defaultdict(list)\nby_author[\"Austen\"].append(\"Emma\")\nprint(by_author[\"Tolkien\"])        # []\n\nq = deque([1, 2])\nq.appendleft(0)\nprint(q)                           # deque([0, 1, 2])" },
        { t: "note", tone: "key", html: "Nhớ một câu: <strong>iterable trả iterator mới; iterator tự trả chính nó và cạn dần</strong>. Nếu một container tự làm iterator, lần lặp thứ hai sẽ rỗng — gần như luôn là bug thiết kế." }
      ]
    }
  ],
  exercises: [
    {
      id: "fraction",
      title: "Fraction hoàn chỉnh",
      file: "fraction.py",
      brief: "Cho Fraction đầy đủ special method: in, so sánh, băm, bốn phép toán với int ở cả hai phía, đổi dấu và truth value.",
      tasks: [
        "<code>Fraction(num=0, den=1)</code> tối giản, mẫu dương; <code>den == 0</code> → <code>ZeroDivisionError</code>; <code>num</code>, <code>den</code> chỉ đọc.",
        "<code>__repr__</code> → <code>Fraction(1, 2)</code>; <code>__str__</code> → <code>1/2</code>, hoặc <code>3</code> khi mẫu 1.",
        "<code>__eq__</code> và <code>__lt__</code> + <code>@total_ordering</code>; <code>__hash__</code> nhất quán với <code>==</code>, kể cả khi so với int.",
        "Hỗ trợ <code>+ - * /</code> với <code>Fraction</code> hoặc <code>int</code> ở cả hai phía; kiểu khác trả <code>NotImplemented</code>; chia 0 → <code>ZeroDivisionError</code>.",
        "<code>__neg__</code>, <code>__bool__</code>; không bao giờ sửa self hay other."
      ],
      expected: "5/6 1/6 1/6 3/2\n3/2 1/2 1 2\nFraction(-1, 2) False 3/2\n[Fraction(1, 3), Fraction(1, 2), Fraction(1, 1)]\nTrue True True\n1",
      starter: "from functools import total_ordering\nfrom math import gcd\n\n\n@total_ordering\nclass Fraction:\n    def __init__(self, num: int = 0, den: int = 1) -> None:\n        ...\n\n    @property\n    def num(self) -> int:\n        ...\n\n    @property\n    def den(self) -> int:\n        ...\n\n    def __repr__(self) -> str:\n        ...\n\n    def __str__(self) -> str:\n        ...\n\n    def __eq__(self, other: object) -> bool:\n        ...\n\n    def __lt__(self, other: object) -> bool:\n        ...\n\n    def __hash__(self) -> int:\n        ...\n\n    def __add__(self, other: object) -> \"Fraction\":\n        ...\n\n    def __radd__(self, other: object) -> \"Fraction\":\n        ...\n\n    def __sub__(self, other: object) -> \"Fraction\":\n        ...\n\n    def __rsub__(self, other: object) -> \"Fraction\":\n        ...\n\n    def __mul__(self, other: object) -> \"Fraction\":\n        ...\n\n    def __rmul__(self, other: object) -> \"Fraction\":\n        ...\n\n    def __truediv__(self, other: object) -> \"Fraction\":\n        ...\n\n    def __rtruediv__(self, other: object) -> \"Fraction\":\n        ...\n\n    def __neg__(self) -> \"Fraction\":\n        ...\n\n    def __bool__(self) -> bool:\n        ...\n",
      tests: "a, b = Fraction(1, 2), Fraction(1, 3)\nassert str(a + b) == '5/6', str(a + b)\nassert str(a - b) == '1/6'\nassert str(a * b) == '1/6'\nassert str(a / b) == '3/2'\nassert str(1 + a) == '3/2'\nassert str(1 - a) == '1/2'\nassert str(2 * a) == '1'\nassert str(1 / a) == '2'\nassert repr(-a) == 'Fraction(-1, 2)', repr(-a)\nassert bool(Fraction(0)) is False\nassert bool(a) is True\nassert str(sum([a, a, a])) == '3/2', str(sum([a, a, a]))\nassert [str(f) for f in sorted([a, b, Fraction(1)])] == ['1/3', '1/2', '1']\nassert (a == Fraction(2, 4)) is True\nassert (a >= b) is True\nassert (Fraction(4, 2) == 2) is True\nassert len({Fraction(2, 1), 2, Fraction(4, 2)}) == 1\n\ntry:\n    a + 'x'\nexcept TypeError:\n    pass\nelse:\n    raise AssertionError('cong voi str phai TypeError')\n\ntry:\n    a / Fraction(0)\nexcept ZeroDivisionError:\n    pass\nelse:\n    raise AssertionError('chia 0 phai ZeroDivisionError')\n\ntry:\n    Fraction(1, 0)\nexcept ZeroDivisionError:\n    pass\nelse:\n    raise AssertionError('mau 0 phai ZeroDivisionError')\n\ntry:\n    a.num = 5\nexcept AttributeError:\n    pass\nelse:\n    raise AssertionError('num phai read-only')\n",
      solution: "from functools import total_ordering\nfrom math import gcd\n\n\n@total_ordering\nclass Fraction:\n    def __init__(self, num: int = 0, den: int = 1) -> None:\n        if not isinstance(num, int) or not isinstance(den, int):\n            raise TypeError(\"num and den must be int\")\n        if den == 0:\n            raise ZeroDivisionError(\"denominator must not be 0\")\n        if den < 0:\n            num, den = -num, -den\n        g = gcd(abs(num), den)\n        self._num = num // g\n        self._den = den // g\n\n    @property\n    def num(self) -> int:\n        return self._num\n\n    @property\n    def den(self) -> int:\n        return self._den\n\n    def __repr__(self) -> str:\n        return f\"Fraction({self._num}, {self._den})\"\n\n    def __str__(self) -> str:\n        if self._den == 1:\n            return str(self._num)\n        return f\"{self._num}/{self._den}\"\n\n    @staticmethod\n    def _as_fraction(other: object) -> \"Fraction | None\":\n        if isinstance(other, Fraction):\n            return other\n        if isinstance(other, int):\n            return Fraction(other)\n        return None\n\n    def __eq__(self, other: object) -> bool:\n        f = self._as_fraction(other)\n        if f is None:\n            return NotImplemented\n        return self._num * f.den == f.num * self._den\n\n    def __lt__(self, other: object) -> bool:\n        f = self._as_fraction(other)\n        if f is None:\n            return NotImplemented\n        return self._num * f.den < f.num * self._den\n\n    def __hash__(self) -> int:\n        if self._den == 1:\n            return hash(self._num)\n        return hash((self._num, self._den))\n\n    def __add__(self, other: object) -> \"Fraction\":\n        f = self._as_fraction(other)\n        if f is None:\n            return NotImplemented\n        return Fraction(self._num * f.den + f.num * self._den,\n                        self._den * f.den)\n\n    def __radd__(self, other: object) -> \"Fraction\":\n        return self + other\n\n    def __sub__(self, other: object) -> \"Fraction\":\n        f = self._as_fraction(other)\n        if f is None:\n            return NotImplemented\n        return Fraction(self._num * f.den - f.num * self._den,\n                        self._den * f.den)\n\n    def __rsub__(self, other: object) -> \"Fraction\":\n        f = self._as_fraction(other)\n        if f is None:\n            return NotImplemented\n        return Fraction(f.num * self._den - self._num * f.den,\n                        f.den * self._den)\n\n    def __mul__(self, other: object) -> \"Fraction\":\n        f = self._as_fraction(other)\n        if f is None:\n            return NotImplemented\n        return Fraction(self._num * f.num, self._den * f.den)\n\n    def __rmul__(self, other: object) -> \"Fraction\":\n        return self * other\n\n    def __truediv__(self, other: object) -> \"Fraction\":\n        f = self._as_fraction(other)\n        if f is None:\n            return NotImplemented\n        return Fraction(self._num * f.den, self._den * f.num)\n\n    def __rtruediv__(self, other: object) -> \"Fraction\":\n        f = self._as_fraction(other)\n        if f is None:\n            return NotImplemented\n        return Fraction(f.num * self._den, f.den * self._num)\n\n    def __neg__(self) -> \"Fraction\":\n        return Fraction(-self._num, self._den)\n\n    def __bool__(self) -> bool:\n        return self._num != 0\n",
      hint: "Viết một helper chuyển int thành Fraction để mọi toán tử không lặp code. Nhớ <code>__rsub__</code> và <code>__rtruediv__</code> không giao hoán: <code>1 - a</code> phải là <code>1 + (-a)</code>, không phải <code>a - 1</code>. Hash của <code>Fraction(2, 1)</code> phải bằng <code>hash(2)</code> để set gộp đúng với int."
    },
    {
      id: "container",
      title: "Library như một container",
      file: "libcontainer.py",
      brief: "Làm Library hoạt động như dict/list: đếm, chứa, truy cập, lặp theo thứ tự tiêu đề, và lọc theo tác giả bằng generator.",
      tasks: [
        "<code>Book</code> là <code>@dataclass(frozen=True)</code> với <code>isbn, title, author</code>.",
        "Library giữ <code>_books: dict[str, Book]</code>; <code>add(book)</code> trùng ISBN → <code>ValueError</code>.",
        "<code>len(lib)</code>, <code>bool(lib)</code> (rỗng → False), <code>isbn in lib</code>, <code>lib[isbn]</code>; ISBN lạ → <code>KeyError</code>.",
        "<code>__iter__</code> là generator trả Book theo thứ tự tiêu đề.",
        "<code>by_author(author) -> Iterator[Book]</code> là generator, dùng lại vòng lặp của <code>__iter__</code>."
      ],
      expected: "0 False\n4 True False\nClean Code\n['333', '111', '444', '222']\n['444', '222']",
      starter: "from collections.abc import Iterator\nfrom dataclasses import dataclass\n\n\n@dataclass(frozen=True)\nclass Book:\n    isbn: str\n    title: str\n    author: str\n\n\nclass Library:\n    def __init__(self) -> None:\n        self._books: dict[str, Book] = {}\n\n    def add(self, book: Book) -> None:\n        ...\n\n    def __len__(self) -> int:\n        ...\n\n    def __contains__(self, isbn: str) -> bool:\n        ...\n\n    def __getitem__(self, isbn: str) -> Book:\n        ...\n\n    def __iter__(self) -> Iterator[Book]:\n        ...\n\n    def by_author(self, author: str) -> Iterator[Book]:\n        ...\n",
      tests: "lib = Library()\nassert len(lib) == 0\nassert bool(lib) is False\n\nlib.add(Book('222', 'Python Tricks', 'Bader'))\nlib.add(Book('111', 'Fluent Python', 'Ramalho'))\nlib.add(Book('333', 'Clean Code', 'Martin'))\nlib.add(Book('444', 'Python Testing', 'Bader'))\n\nassert len(lib) == 4\nassert bool(lib) is True\nassert '111' in lib\nassert '999' not in lib\nassert lib['333'].title == 'Clean Code'\n\nassert [b.isbn for b in lib] == ['333', '111', '444', '222'], [b.isbn for b in lib]\nassert [b.isbn for b in lib.by_author('Bader')] == ['444', '222']\nassert [b.isbn for b in lib.by_author('Nobody')] == []\n\n# lap lan hai van day du\ntwice = [[b.isbn for b in lib] for _ in range(2)]\nassert twice[0] == twice[1]\n\ntry:\n    lib.add(Book('111', 'Duplicate', 'X'))\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('ISBN trung phai ValueError')\n\ntry:\n    lib['999']\nexcept KeyError:\n    pass\nelse:\n    raise AssertionError('ISBN la phai KeyError')\n\nb = Book('1', 'A', 'X')\ntry:\n    b.title = 'B'\nexcept Exception:\n    pass\nelse:\n    raise AssertionError('Book phai frozen')\n",
      solution: "from collections.abc import Iterator\nfrom dataclasses import dataclass\n\n\n@dataclass(frozen=True)\nclass Book:\n    isbn: str\n    title: str\n    author: str\n\n\nclass Library:\n    def __init__(self) -> None:\n        self._books: dict[str, Book] = {}\n\n    def add(self, book: Book) -> None:\n        if book.isbn in self._books:\n            raise ValueError(f\"duplicate isbn: {book.isbn}\")\n        self._books[book.isbn] = book\n\n    def __len__(self) -> int:\n        return len(self._books)\n\n    def __contains__(self, isbn: str) -> bool:\n        return isbn in self._books\n\n    def __getitem__(self, isbn: str) -> Book:\n        return self._books[isbn]\n\n    def __iter__(self) -> Iterator[Book]:\n        for book in sorted(self._books.values(), key=lambda b: b.title):\n            yield book\n\n    def by_author(self, author: str) -> Iterator[Book]:\n        for book in self:\n            if book.author == author:\n                yield book\n",
      hint: "<code>__iter__</code> là generator, nên mỗi vòng lặp mới tự có generator mới — đây là lý do container nên là iterable. <code>by_author</code> lặp qua <code>self</code> để tái sử dụng thứ tự tiêu đề."
    },
    {
      id: "fib",
      title: "Fibonacci: iterator class và generator",
      file: "fib.py",
      brief: "Cài cùng một dãy bằng hai cách để thấy rõ generator ngắn hơn ở đâu và ai quản lý StopIteration.",
      tasks: [
        "<code>FibIterator(count)</code>: <code>count</code> số đầu tiên; <code>count &lt; 0</code> → <code>ValueError</code>.",
        "<code>__iter__</code> trả self; <code>__next__</code> ném <code>StopIteration</code> khi hết.",
        "<code>fibonacci()</code> là generator vô hạn 0, 1, 1, 2, 3…",
        "Dùng <code>itertools.islice</code> để lấy 10 số đầu; không được <code>list(fibonacci())</code>.",
        "Comment ngắn: vì sao generator không cần tự ném StopIteration."
      ],
      expected: "[0, 1, 1, 2, 3, 5, 8]\n0 done\n[0, 1, 1, 2, 3, 5, 8, 13, 21, 34]\n[0, 2, 8, 34, 144]\n1597",
      starter: "from collections.abc import Iterator\nfrom itertools import islice\n\n\nclass FibIterator:\n    def __init__(self, count: int) -> None:\n        ...\n\n    def __iter__(self) -> \"FibIterator\":\n        ...\n\n    def __next__(self) -> int:\n        ...\n\n\ndef fibonacci() -> Iterator[int]:\n    ...\n",
      tests: "from itertools import islice\n\nassert list(FibIterator(7)) == [0, 1, 1, 2, 3, 5, 8]\nassert list(FibIterator(0)) == []\nit = FibIterator(1)\nassert next(it) == 0\nassert next(it, 'done') == 'done'\nassert next(it, 'done') == 'done'\n\nassert list(islice(fibonacci(), 10)) == [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]\nevens = (x for x in fibonacci() if x % 2 == 0)\nassert list(islice(evens, 5)) == [0, 2, 8, 34, 144]\nassert next(x for x in fibonacci() if x > 1000) == 1597\n\nfor bad in [-1, -10]:\n    try:\n        FibIterator(bad)\n    except ValueError:\n        pass\n    else:\n        raise AssertionError('count am phai ValueError')\n\nf = fibonacci()\nassert iter(f) is f\nassert len(list(islice(f, 3))) == 3\n",
      solution: "from collections.abc import Iterator\nfrom itertools import islice\n\n\nclass FibIterator:\n    def __init__(self, count: int) -> None:\n        if count < 0:\n            raise ValueError(\"count must be >= 0\")\n        self._left = count\n        self._a, self._b = 0, 1\n\n    def __iter__(self) -> \"FibIterator\":\n        return self\n\n    def __next__(self) -> int:\n        if self._left == 0:\n            raise StopIteration\n        self._left -= 1\n        value = self._a\n        self._a, self._b = self._b, self._a + self._b\n        return value\n\n\ndef fibonacci() -> Iterator[int]:\n    a, b = 0, 1\n    while True:\n        yield a\n        a, b = b, a + b\n",
      hint: "Iterator class phải tự quản số lượng còn lại và tự ném <code>StopIteration</code>. Generator chỉ cần <code>yield</code>; khi hàm kết thúc, Python tự ném <code>StopIteration</code> cho bạn."
    },
    {
      id: "matrix_ops",
      title: "Matrix với indexing và toán tử",
      file: "matrix.py",
      brief: "Cài đặt class Matrix hỗ trợ đọc/ghi <code>m[i, j]</code>, cộng ma trận, nhân ma trận, nhân vô hướng hai phía và so sánh giá trị.",
      tasks: [
        "<code>Matrix(rows)</code>: rỗng hoặc không chữ nhật → <code>ValueError</code>; copy phòng thủ các hàng.",
        "Class method <code>zeros(n, m)</code> (n, m &le; 0 → <code>ValueError</code>) và read-only property <code>shape -&gt; (n, m)</code>.",
        "<code>__getitem__</code> và <code>__setitem__</code> nhận tuple <code>(i, j)</code>.",
        "<code>a + b</code> (cùng shape) và <code>a * b</code> (số cột a == số hàng b); sai kích thước → <code>ValueError</code>.",
        "<code>a * k</code> và <code>k * a</code> với vô hướng <code>int | float</code>; kiểu khác trả <code>NotImplemented</code>.",
        "<code>__eq__</code> so sánh mọi phần tử (giữ unhashable); <code>__repr__</code> → <code>Matrix([[1, 2], [3, 4]])</code>."
      ],
      expected: "2 (2, 2) Matrix([[0, 0, 0]])\nMatrix([[1, 3], [4, 4]])\nMatrix([[2, 1], [4, 3]])\nTrue False\nMatrix([[1, 2], [3, 0]])",
      starter: "class Matrix:\n    def __init__(self, rows: list[list[float]]) -> None:\n        ...\n\n    @classmethod\n    def zeros(cls, n: int, m: int) -> \"Matrix\":\n        ...\n\n    @property\n    def shape(self) -> tuple[int, int]:\n        ...\n\n    def __getitem__(self, pos: tuple[int, int]) -> float:\n        ...\n\n    def __setitem__(self, pos: tuple[int, int], value: float) -> None:\n        ...\n\n    def __add__(self, other: object) -> \"Matrix\":\n        ...\n\n    def __mul__(self, other: object) -> \"Matrix\":\n        ...\n\n    def __rmul__(self, other: object) -> \"Matrix\":\n        ...\n\n    def __eq__(self, other: object) -> bool:\n        ...\n\n    def __repr__(self) -> str:\n        ...\n",
      tests: "a = Matrix([[1, 2], [3, 4]])\nb = Matrix([[0, 1], [1, 0]])\nassert a[0, 1] == 2\nassert a.shape == (2, 2)\nassert repr(Matrix.zeros(1, 3)) == 'Matrix([[0, 0, 0]])'\nassert a + b == Matrix([[1, 3], [4, 4]])\nassert a * b == Matrix([[2, 1], [4, 3]])\nassert 2 * a == a + a\nassert a * 2 == a + a\nassert (a == b) is False\nassert (a == 'x') is False\na[1, 1] = 0\nassert repr(a) == 'Matrix([[1, 2], [3, 0]])'\nassert Matrix.__hash__ is None\n\ntry:\n    a + Matrix([[1, 2, 3]])\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('cong khac shape phai ValueError')\n\ntry:\n    a * Matrix([[1, 2, 3]])\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('nhan khac kich thuoc phai ValueError')\n\ntry:\n    a + 'x'\nexcept TypeError:\n    pass\nelse:\n    raise AssertionError('cong voi str phai TypeError')\n",
      solution: "class Matrix:\n    def __init__(self, rows: list[list[float]]) -> None:\n        if not rows or not rows[0]:\n            raise ValueError(\"matrix must not be empty\")\n        width = len(rows[0])\n        if any(len(row) != width for row in rows):\n            raise ValueError(\"rows must have the same length\")\n        self._rows = [list(row) for row in rows]\n\n    @classmethod\n    def zeros(cls, n: int, m: int) -> \"Matrix\":\n        if n <= 0 or m <= 0:\n            raise ValueError(\"dimensions must be positive\")\n        return cls([[0] * m for _ in range(n)])\n\n    @property\n    def shape(self) -> tuple[int, int]:\n        return len(self._rows), len(self._rows[0])\n\n    def __getitem__(self, pos: tuple[int, int]) -> float:\n        i, j = pos\n        return self._rows[i][j]\n\n    def __setitem__(self, pos: tuple[int, int], value: float) -> None:\n        i, j = pos\n        self._rows[i][j] = value\n\n    def __add__(self, other: object) -> \"Matrix\":\n        if not isinstance(other, Matrix):\n            return NotImplemented\n        if self.shape != other.shape:\n            raise ValueError(\"shape mismatch for addition\")\n        rows, cols = self.shape\n        return Matrix([[self._rows[i][j] + other._rows[i][j] for j in range(cols)] for i in range(rows)])\n\n    def __mul__(self, other: object) -> \"Matrix\":\n        if isinstance(other, (int, float)) and not isinstance(other, bool):\n            return Matrix([[v * other for v in row] for row in self._rows])\n        if isinstance(other, Matrix):\n            r1, c1 = self.shape\n            r2, c2 = other.shape\n            if c1 != r2:\n                raise ValueError(\"shape mismatch for multiplication\")\n            return Matrix([\n                [sum(self._rows[i][k] * other._rows[k][j] for k in range(c1)) for j in range(c2)]\n                for i in range(r1)\n            ])\n        return NotImplemented\n\n    def __rmul__(self, other: object) -> \"Matrix\":\n        if isinstance(other, (int, float)) and not isinstance(other, bool):\n            return self * other\n        return NotImplemented\n\n    def __eq__(self, other: object) -> bool:\n        if not isinstance(other, Matrix):\n            return NotImplemented\n        return self._rows == other._rows\n\n    def __repr__(self) -> str:\n        return f\"Matrix({self._rows!r})\"\n",
      hint: "Khi viết <code>m[i, j]</code>, Python truyền một tuple <code>(i, j)</code> vào <code>__getitem__</code>/<code>__setitem__</code>. Trong <code>__mul__</code>, tách hai nhánh: số vô hướng <code>(int, float)</code> và <code>Matrix</code>; kiểu lạ trả <code>NotImplemented</code>."
    }
  ],
  quiz: [
    {
      type: "mcq",
      ref: "text",
      q: "<code>print([f])</code> gọi method nào của <code>f</code>?",
      options: ["<code>__str__</code>", "<code>__repr__</code>", "Cả hai", "<code>__format__</code>"],
      answer: 1,
      why: "Container dùng repr cho phần tử. Chỉ <code>print(f)</code> mới dùng <code>__str__</code> (fallback repr nếu thiếu)."
    },
    {
      type: "mcq",
      ref: "eqhash",
      q: "Sau khi định nghĩa <code>__eq__</code> mà không định nghĩa <code>__hash__</code>, điều gì xảy ra?",
      options: [
        "Hash vẫn dùng id.",
        "<code>__hash__</code> trở thành None và object unhashable.",
        "Python tự sinh hash từ các field.",
        "Set tự so sánh tuần tự."
      ],
      answer: 1,
      why: "Python đặt <code>__hash__ = None</code> để tránh hai object bằng nhau có hash khác nhau. Muốn dùng trong set/dict phải định nghĩa hash nhất quán với eq."
    },
    {
      type: "mcq",
      ref: "eqhash",
      q: "<code>__eq__</code> trả <code>NotImplemented</code> khi gặp kiểu lạ. Python làm gì tiếp?",
      options: [
        "Ném TypeError ngay.",
        "Trả False ngay.",
        "Thử <code>__eq__</code> của toán hạng bên phải, rồi cuối cùng fallback identity.",
        "Gọi <code>__hash__</code>."
      ],
      answer: 2,
      why: "NotImplemented là tín hiệu “tôi không biết so với kiểu này”. Python thử phía còn lại, sau đó fallback về so sánh identity cho <code>==</code>."
    },
    {
      type: "mcq",
      ref: "ops",
      q: "Trong <code>a + b</code>, nếu <code>a.__add__(b)</code> trả NotImplemented và <code>b.__radd__</code> không có, kết quả là:",
      options: ["0", "None", "TypeError", "Tự gọi lại __add__"],
      answer: 2,
      why: "Python thử add của trái, rồi radd của phải. Không có kết quả nào thì mới ném TypeError. Vì thế đừng tự ném TypeError trong toán tử."
    },
    {
      type: "mcq",
      ref: "ops",
      q: "<code>sum([h, h, h])</code> hoạt động được sau khi cài <code>__radd__</code> vì:",
      options: [
        "sum bắt đầu bằng 0 rồi cộng từng phần tử; <code>0 + h</code> gọi <code>h.__radd__(0)</code>.",
        "sum tự gọi <code>__add__</code> ba lần.",
        "sum chuyển Fraction thành float.",
        "sum dùng <code>__mul__</code>."
      ],
      answer: 0,
      why: "Đây là lý do cài <code>__radd__</code> cho int lại hữu ích ngoài việc hỗ trợ <code>1 + h</code>."
    },
    {
      type: "mcq",
      ref: "container",
      q: "Một class chỉ có <code>__len__</code>, không có <code>__bool__</code>. <code>bool(obj)</code> dựa trên gì?",
      options: ["Luôn True", "<code>len(obj) != 0</code>", "Luôn False", "TypeError"],
      answer: 1,
      why: "Thiếu <code>__bool__</code>, Python fallback sang <code>__len__</code>. Nhờ vậy container rỗng tự nhiên là falsy."
    },
    {
      type: "mcq",
      ref: "iter",
      q: "Điều nào đúng về iterator?",
      options: [
        "Lặp được nhiều lần, mỗi lần từ đầu.",
        "Có <code>__next__</code>, <code>__iter__</code> trả self, và cạn sau một lần dùng.",
        "Luôn là generator.",
        "Không thể dùng trong <code>for</code>."
      ],
      answer: 1,
      why: "Iterator giữ vị trí và tự trả chính nó. Iterable (như list) trả iterator mới mỗi lần, nên lặp được nhiều lần."
    },
    {
      type: "mcq",
      ref: "iter",
      q: "Generator khác iterator class ở điểm nào?",
      options: [
        "Generator không dùng được trong for.",
        "Generator tự ném StopIteration khi hàm kết thúc và giữ state bằng yield.",
        "Generator phải cài __next__ thủ công.",
        "Generator luôn trả list."
      ],
      answer: 1,
      why: "Hàm có <code>yield</code> tự tạo iterator; mỗi lần <code>next</code> chạy đến yield tiếp theo. Không cần viết <code>__iter__</code>/<code>__next__</code> hay StopIteration."
    },
    {
      type: "input",
      ref: "eqhash",
      q: "<code>len({Fraction(2, 1), 2, Fraction(4, 2)})</code> bằng bao nhiêu, nếu <code>__hash__</code> và <code>__eq__</code> nhất quán với int?",
      accept: ["1"],
      placeholder: "nhập số",
      why: "Cả ba đều bằng 2. Với hash đúng (<code>hash(Fraction(2,1)) == hash(2)</code>), set gộp chúng làm một phần tử."
    }
  ]
});
