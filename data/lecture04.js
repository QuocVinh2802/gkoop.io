window.OOP_DATA.lectures.push({
  id: "04",
  num: "04",
  short: "Vòng đời & mô hình",
  title: "Vòng đời đối tượng và mô hình đối tượng",
  en: "Object Life Cycle & Object Model",
  blurb: "Một object không chỉ là “cái hộp có thuộc tính”. Nó được tạo bởi __new__, khởi tạo bởi __init__, được chia sẻ qua tên, copy nông hoặc sâu, và bị huỷ khi hết tham chiếu. Hiểu chương này để không viết ra bug chia sẻ dữ liệu.",
  goals: [
    "Phân biệt tên, tham chiếu và object; giải thích assignment không copy.",
    "Phân biệt mutable/immutable, == và is, truyền tham số kiểu call-by-sharing.",
    "Mô tả __new__ → __init__, viết invariant và tránh mutable default.",
    "Phân biệt instance attribute, class attribute, instance/class/static method.",
    "Chọn copy nông, copy sâu, defensive copy; hiểu refcount, GC và __del__.",
    "Giải thích composition/aggregation bằng vòng đời thực tế của object."
  ],
  sections: [
    {
      id: "names",
      kind: "theory",
      title: "Tên, tham chiếu và object",
      blocks: [
        { t: "p", html: "Trong Python, biến không phải chiếc hộp chứa giá trị. Nó là <strong>tên</strong> gắn vào một object trong bộ nhớ. Mỗi object có identity (<code>id(obj)</code>, không đổi), type (<code>type(obj)</code>, quyết định hành vi) và value (dữ liệu)." },
        { t: "code", code: "x = 42\nprint(type(x))     # <class 'int'>\nprint(id(x))       # một con số định danh\n\ndef greet() -> str:\n    return \"hi\"\n\nclass Fraction:\n    pass\n\nprint(type(greet))     # <class 'function'>\nprint(type(Fraction))  # <class 'type'>" },
        { t: "p", html: "<code>b = a</code> không sao chép object; nó chỉ buộc thêm một tên vào cùng object. Vì vậy thay đổi qua tên này được nhìn thấy qua tên kia — nếu object mutable." },
        { t: "code", code: "a = [1, 2]\nb = a          # không copy\nb.append(3)\nprint(a)       # [1, 2, 3]\nprint(a is b)  # True", caption: "Một object, hai tên. Sửa qua b là sửa chính object đó." },
        {
          t: "table",
          head: ["Loại", "Kiểu dựng sẵn", "Giá trị đổi được sau khi tạo?"],
          rows: [
            ["Immutable", "int, float, bool, str, tuple, frozenset", "Không — “đổi” tạo object mới"],
            ["Mutable", "list, dict, set, hầu hết class tự viết", "Có — tại chỗ, thấy qua mọi tên"]
          ]
        },
        { t: "code", code: "s = \"hi\"\nt = s\nt += \"!\"\nprint(s, t)   # hi hi!\n\nu = [1]\nv = u\nv += [2]\nprint(u, v)   # [1, 2] [1, 2]" },
        { t: "note", tone: "key", html: "<code>+=</code> trên list gọi <code>__iadd__</code> và sửa tại chỗ. Trên str, <code>+=</code> tạo string mới rồi gán lại tên. Cùng một toán tử, hai cơ chế khác nhau vì một bên mutable, một bên immutable." },
        { t: "p", html: "<code>==</code> hỏi hai object có giá trị bằng nhau không (gọi <code>__eq__</code>); <code>is</code> hỏi chúng có phải cùng một object không (so sánh identity). Chỉ dùng <code>is</code> cho singleton như <code>None</code>; với class tự viết, mặc định <code>==</code> rơi về identity." },
        { t: "code", code: "a = [1, 2]\nb = [1, 2]\nc = a\nprint(a == b)  # True\nprint(a is b)  # False\nprint(a is c)  # True\n\nclass Point:\n    def __init__(self, x: int, y: int) -> None:\n        self.x, self.y = x, y\n\nprint(Point(1, 2) == Point(1, 2))  # False: chưa có __eq__" },
        { t: "sim", id: "refs" },
        { t: "p", html: "Python truyền <strong>tham chiếu tới object</strong> (call by sharing). Tham số là một tên mới cho cùng object: mutate thì caller thấy, nhưng gán lại tên tham số thì không ảnh hưởng caller." },
        { t: "code", code: "def add_item(items: list[int], x: int) -> None:\n    items.append(x)        # sửa object của caller\n\ndef reset(items: list[int]) -> None:\n    items = []             # chỉ gán lại tên cục bộ\n\ndata = [1, 2]\nadd_item(data, 3)\nprint(data)    # [1, 2, 3]\nreset(data)\nprint(data)    # [1, 2, 3]" }
      ]
    },
    {
      id: "init",
      kind: "theory",
      title: "__new__, __init__ và invariant",
      blocks: [
        { t: "p", html: "<code>Fraction(1, 2)</code> gồm ba bước: <strong>(1)</strong> gọi <code>Fraction.__new__(Fraction)</code> để cấp phát object rỗng; <strong>(2)</strong> gọi <code>obj.__init__(1, 2)</code> để gán attribute; <strong>(3)</strong> trả object và gắn vào tên. Gần như không bao giờ cần viết <code>__new__</code>, trừ khi kế thừa kiểu immutable." },
        { t: "code", code: "class Fraction:\n    def __init__(self, num: int, den: int) -> None:\n        self.num = num\n        self.den = den\n\n    def value(self) -> float:\n        return self.num / self.den\n\nf = Fraction(1, 2)\nprint(f.num, f.den)  # 1 2\nprint(f.value())     # 0.5" },
        { t: "p", html: "<code>__init__</code> không tạo object và phải trả <code>None</code>; trả giá trị khác gây <code>TypeError</code>. Nó chạy ngay sau khi object được cấp phát, nên đây là nơi duy nhất nên tạo toàn bộ attribute và kiểm tra invariant." },
        { t: "code", code: "from math import gcd\n\nclass Fraction:\n    def __init__(self, num: int = 0, den: int = 1) -> None:\n        if den == 0:\n            raise ValueError(\"den must be != 0\")\n        if den < 0:\n            num, den = -num, -den\n        g = gcd(num, den)\n        self.num = num // g\n        self.den = den // g\n\nprint(Fraction(2, -4).num)  # -1\nFraction(1, 0)              # ValueError", caption: "Chuẩn hoá ngay khi tạo: den > 0, tối giản, dấu nằm ở num." },
        { t: "p", html: "Python không có overload constructor: định nghĩa <code>__init__</code> lần hai sẽ ghi đè lần đầu. Cách đúng là dùng tham số mặc định, và với kiểu đầu vào thật khác thì thêm <strong>alternative constructor</strong> bằng <code>@classmethod</code>." },
        { t: "code", code: "class Fraction:\n    def __init__(self, num: int = 0, den: int = 1) -> None:\n        self.num, self.den = num, den\n\n    @classmethod\n    def from_string(cls, text: str) -> \"Fraction\":\n        num, den = text.split(\"/\")\n        return cls(int(num), int(den))\n\n    @classmethod\n    def from_int(cls, n: int) -> \"Fraction\":\n        return cls(n, 1)\n\n    def __str__(self) -> str:\n        return f\"{self.num}/{self.den}\"\n\nprint(Fraction.from_string(\"3/4\"))  # 3/4\nprint(Fraction.from_int(5))        # 5/1" },
        { t: "compare", wrongTitle: "Mutable default dùng chung", wrongCode: "class Course:\n    def __init__(self, name, students=[]):\n        self.name = name\n        self.students = students\n\na = Course(\"OOP\")\nb = Course(\"DSA\")\na.students.append(\"An\")\nprint(b.students)  # ['An']", wrongNote: "List mặc định được tạo một lần lúc def. Mọi Course không truyền students dùng chung list đó.", rightTitle: "Tạo list mới mỗi lần", rightCode: "class Course:\n    def __init__(self, name, students=None):\n        self.name = name\n        if students is None:\n            students = []\n        self.students = list(students)\n\na = Course(\"OOP\")\nb = Course(\"DSA\")\na.students.append(\"An\")\nprint(b.students)  # []", rightNote: "<code>list(students)</code> còn bảo vệ khỏi việc caller giữ và sửa list sau khi truyền vào." },
        { t: "sim", id: "defaults" },
        { t: "note", tone: "warn", html: "Invariant phải đúng sau <strong>mọi</strong> lần khởi tạo, kể cả khi dữ liệu đến từ classmethod. Vì <code>from_string</code> gọi <code>cls(...)</code>, nó dùng lại đúng <code>__init__</code> đã kiểm tra — đừng tự gán attribute trong classmethod." }
      ]
    },
    {
      id: "attrs",
      kind: "theory",
      title: "Class attribute, instance attribute và ba loại method",
      blocks: [
        { t: "p", html: "Attribute định nghĩa trong thân class là <strong>class attribute</strong>, dùng chung. Attribute gán vào <code>self</code> là <strong>instance attribute</strong>, mỗi object một bản. Đọc <code>a.school</code> tìm instance trước, rồi mới lên class." },
        { t: "code", code: "class Student:\n    school = \"HCMUS\"   # class attribute\n    count = 0\n\n    def __init__(self, sid: str, name: str) -> None:\n        self.sid = sid           # instance attribute\n        self.name = name\n        Student.count += 1\n\na = Student(\"23120001\", \"An\")\nb = Student(\"23120002\", \"Binh\")\n\nprint(a.school, b.school)  # HCMUS HCMUS\nprint(Student.count)       # 2" },
        { t: "p", html: "Gán qua object <strong>luôn</strong> tạo/cập nhật instance attribute. Vì thế <code>a.school = \"VNU\"</code> không đổi class; nó chỉ che class attribute bằng một bản riêng. Và <code>a.count += 1</code> là bug: nó đọc count của class, cộng một, rồi tạo count riêng trên a." },
        { t: "code", code: "a.school = \"VNU\"\nprint(a.school)      # VNU\nprint(b.school)      # HCMUS\nprint(Student.school)  # HCMUS\n\na.count += 1\nprint(Student.count)  # vẫn 2\nprint(vars(a))        # có count riêng", caption: "Đây là lý do phải tăng biến đếm bằng <code>Student.count += 1</code>." },
        { t: "p", html: "Mutable class attribute còn nguy hiểm hơn: <code>self.members.append(...)</code> không gán tên, nên nó sửa đúng cái list dùng chung của class." },
        { t: "compare", wrongTitle: "List trên class bị chia sẻ", wrongCode: "class Team:\n    members = []\n\n    def add(self, name):\n        self.members.append(name)\n\nt1, t2 = Team(), Team()\nt1.add(\"An\")\nprint(t2.members)  # ['An']", wrongNote: "Không có <code>self.members = ...</code>, chỉ có mutation, nên list của class bị dùng chung.", rightTitle: "Mỗi team một list", rightCode: "class Team:\n    def __init__(self):\n        self.members = []\n\n    def add(self, name):\n        self.members.append(name)\n\nt1, t2 = Team(), Team()\nt1.add(\"An\")\nprint(t2.members)  # []", rightNote: "Tạo list trong <code>__init__</code>: dữ liệu thuộc về từng instance." },
        { t: "sim", id: "attr" },
        {
          t: "table",
          head: ["", "Instance method", "Class method", "Static method"],
          rows: [
            ["Decorator", "(không)", "<code>@classmethod</code>", "<code>@staticmethod</code>"],
            ["Tham số đầu", "<code>self</code> — object", "<code>cls</code> — class", "(không)"],
            ["Truy cập được", "object + class", "chỉ class (cls)", "chỉ tham số"],
            ["Dùng cho", "hành vi của một object", "alternative constructor, biến đếm", "helper thuộc khái niệm"],
            ["Gọi", "<code>f.value()</code>", "<code>Fraction.from_string(\"1/2\")</code>", "<code>Fraction.is_valid(1, 0)</code>"]
          ]
        },
        { t: "code", code: "class Fraction:\n    def __init__(self, num: int = 0, den: int = 1) -> None:\n        if not Fraction.is_valid(num, den):\n            raise ValueError(\"invalid fraction\")\n        self.num, self.den = num, den\n\n    @staticmethod\n    def is_valid(num: int, den: int) -> bool:\n        return den != 0\n\nprint(Fraction.is_valid(1, 0))  # False" },
        { t: "note", tone: "info", html: "<code>cls(...)</code> trong classmethod quan trọng hơn vẻ ngoài: nó cho subclass tạo đúng kiểu của mình. Đây là nền của factory method ở chương 12 và cũng là lý do không viết cứng <code>Fraction(...)</code>." }
      ]
    },
    {
      id: "copy",
      kind: "theory",
      title: "Copy: gán, nông, sâu và defensive copy",
      blocks: [
        { t: "p", html: "Gán không copy. <code>copy.copy(x)</code> tạo object ngoài mới nhưng các attribute bên trong vẫn trỏ vào object cũ. <code>copy.deepcopy(x)</code> copy đệ quy mọi thứ được tham chiếu. Với list/dict, <code>list(x)</code>, <code>x[:]</code>, <code>x.copy()</code> là copy nông." },
        { t: "code", code: "import copy\n\nclass Polygon:\n    def __init__(self, points: list[list[int]]) -> None:\n        self.points = points\n\np = Polygon([[0, 0], [1, 0], [0, 1]])\ns = copy.copy(p)\nd = copy.deepcopy(p)\n\np.points[0][0] = 9\nprint(s.points[0])  # [9, 0]  — dùng chung list hàng\nprint(s is p)       # False   — vỏ ngoài là object mới\nprint(d.points[0])  # [0, 0]  — độc lập hoàn toàn" },
        { t: "sim", id: "copy" },
        { t: "p", html: "Nếu <code>__init__</code> lưu thẳng một list mutable từ caller, caller vẫn giữ tên và có thể sửa state của object sau đó. <strong>Defensive copy</strong> giải quyết: copy khi nhận vào, copy khi trả ra." },
        { t: "code", code: "Point = tuple[int, int]\n\nclass Polygon:\n    def __init__(self, points: list[Point]) -> None:\n        self._points = list(points)   # copy khi nhận\n\n    def points(self) -> list[Point]:\n        return list(self._points)     # copy khi trả\n\npts = [(0, 0), (1, 0), (0, 1)]\npoly = Polygon(pts)\npts.clear()\nprint(len(poly.points()))  # 3" },
        { t: "note", tone: "key", html: "Chỉ cần copy phòng thủ khi bên trong là <strong>mutable</strong>. Tuple, string, int không cần: chia sẻ chúng an toàn. Và nếu object của bạn immutable, có thể trả thẳng dữ liệu — đó là chủ đề chương 05." }
      ]
    },
    {
      id: "life",
      kind: "theory",
      title: "Kết thúc vòng đời: refcount, GC và __del__",
      blocks: [
        { t: "p", html: "Python không có lệnh <code>delete object</code>. CPython đếm số tham chiếu tới mỗi object; khi về 0, object được giải phóng ngay. <code>del name</code> chỉ xoá một <strong>tên</strong>, không xoá object nếu còn tên khác." },
        { t: "code", code: "import sys\n\na = [1, 2, 3]\nb = a\nprint(sys.getrefcount(a))  # ví dụ 3 (a, b, tham số tạm)\ndel a                       # xoá tên a\nprint(b)                    # [1, 2, 3] — object còn sống\nb = None                    # tham chiếu cuối mất → list được giải phóng" },
        { t: "p", html: "Bộ thu gom rác (<code>gc</code>) xử lý thêm các <strong>chu trình tham chiếu</strong> — nhóm object trỏ vòng vào nhau nên refcount không bao giờ về 0. Bạn hiếm khi phải gọi <code>gc</code> thủ công." },
        { t: "p", html: "<code>__del__</code> là finalizer, được gọi khi object sắp bị huỷ — nhưng không đảm bảo thời điểm, thậm chí không đảm bảo được gọi (khi interpreter thoát, hoặc object nằm trong chu trình). Vì thế <strong>không dùng <code>__del__</code> để giải phóng file, socket, lock</strong>." },
        { t: "code", code: "class TempFile:\n    def __init__(self, path: str) -> None:\n        self.f = open(path, \"w\")\n\n    def close(self) -> None:\n        self.f.close()\n\n    def __enter__(self) -> \"TempFile\":\n        return self\n\n    def __exit__(self, *exc: object) -> None:\n        self.close()\n\nwith TempFile(\"log.txt\") as t:\n    t.f.write(\"hello\")\nprint(t.f.closed)  # True — đóng kể cả khi có exception" },
        { t: "sim", id: "own" },
        { t: "p", html: "Từ góc nhìn vòng đời, <strong>composition</strong> nghĩa là cái toàn thể giữ <em>tham chiếu duy nhất</em> tới các part. Xoá whole → refcount của part về 0 → part chết. <strong>Aggregation</strong> nghĩa là part còn được tên khác hoặc whole khác giữ, nên sống tiếp." },
        { t: "code", code: "import weakref\n\nclass Point:\n    def __init__(self, x: int, y: int) -> None:\n        self.x, self.y = x, y\n\nclass Polygon:\n    def __init__(self, pts: list[Point]) -> None:\n        self._pts = [Point(p.x, p.y) for p in pts]  # copy part\n\n    def vertex(self, i: int) -> tuple[int, int]:\n        return (self._pts[i].x, self._pts[i].y)\n\na = Point(0, 0)\npoly = Polygon([a, Point(3, 0), Point(0, 4)])\na.x = 9\nprint(poly.vertex(0))  # (0, 0) — poly không giữ a\n\npart = weakref.ref(poly._pts[0])\ndel poly\nprint(part())  # None — part bị giải phóng cùng poly", caption: "Composition: whole giữ tham chiếu duy nhất tới các part." },
        { t: "code", code: "class Teacher:\n    def __init__(self, name: str) -> None:\n        self.name = name\n\nclass Department:\n    def __init__(self, name: str) -> None:\n        self.name = name\n        self.teachers: list[Teacher] = []\n\n    def add(self, t: Teacher) -> None:\n        self.teachers.append(t)  # giữ cùng object, không copy\n\nhoang = Teacher(\"Hoang\")\nse = Department(\"Software Engineering\")\nai = Department(\"Artificial Intelligence\")\nse.add(hoang)\nai.add(hoang)\ndel se\nprint(hoang.name)                # Hoang — vẫn sống\nprint(ai.teachers[0] is hoang)   # True", caption: "Aggregation: xoá một whole (se), part (hoang) vẫn sống vì còn tên ngoài và whole khác trỏ tới." },
        { t: "note", tone: "key", html: "Câu thần chú: <em>sở hữu một part = là người duy nhất giữ tham chiếu tới nó</em>. Python không có khái niệm ownership riêng; nó chỉ có refcount." }
      ]
    }
  ],
  exercises: [
    {
      id: "fraction",
      title: "Fraction luôn hợp lệ",
      file: "fraction.py",
      brief: "Viết class Fraction không bao giờ ở trạng thái sai: mẫu dương, tối giản, và có hai alternative constructor.",
      tasks: [
        "<code>Fraction(num: int = 0, den: int = 1)</code>; tham số không phải int → <code>TypeError</code>; <code>den == 0</code> → <code>ValueError</code>.",
        "Luôn tối giản bằng <code>math.gcd</code>, mẫu dương: <code>(2, -4)</code> → <code>-1/2</code>; <code>(0, -5)</code> → <code>0/1</code>.",
        "<code>from_string(text)</code>: nhận <code>\"a/b\"</code> hoặc <code>\"a\"</code>, cho phép khoảng trắng; còn lại <code>ValueError</code>.",
        "<code>from_float(x)</code>: dùng <code>x.as_integer_ratio()</code>; <code>inf</code>/<code>nan</code> → <code>ValueError</code>.",
        "Cả hai classmethod trả <code>cls(...)</code>, không tự gán attribute.",
        "<code>__str__</code> trả <code>\"num/den\"</code>."
      ],
      expected: "-1/2\n3/4\n3/4\n36028797018963968\nValueError: den must be != 0\nValueError: invalid fraction: 'a/b'\nValueError: invalid fraction: '1/2/3'",
      starter: "from math import gcd\n\n\nclass Fraction:\n    def __init__(self, num: int = 0, den: int = 1) -> None:\n        ...\n\n    @classmethod\n    def from_string(cls, text: str) -> \"Fraction\":\n        ...\n\n    @classmethod\n    def from_float(cls, x: float) -> \"Fraction\":\n        ...\n\n    def __str__(self) -> str:\n        return f\"{self.num}/{self.den}\"\n",
      tests: "assert str(Fraction(2, -4)) == '-1/2', str(Fraction(2, -4))\nassert str(Fraction(0, -5)) == '0/1', str(Fraction(0, -5))\nassert str(Fraction(6, 8)) == '3/4'\nassert str(Fraction()) == '0/1'\nassert str(Fraction.from_string(' 6/8 ')) == '3/4', str(Fraction.from_string(' 6/8 '))\nassert str(Fraction.from_float(0.75)) == '3/4'\nassert Fraction.from_float(0.1).den > 1\ntry:\n    Fraction(1, 0)\nexcept ValueError as err:\n    assert 'den' in str(err), str(err)\nelse:\n    raise AssertionError('den 0 phai ValueError')\n\ntry:\n    Fraction('1', 2)\nexcept TypeError:\n    pass\nelse:\n    raise AssertionError('num khong phai int phai TypeError')\n\nfor bad in ['1/0', 'a/b', '1/2/3']:\n    try:\n        Fraction.from_string(bad)\n    except ValueError:\n        pass\n    else:\n        raise AssertionError('phai ValueError: ' + bad)\n\ntry:\n    Fraction.from_float(float('inf'))\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('inf phai ValueError')\n\nassert str(Fraction.from_string('5')) == '5/1'\n",
      solution: "from math import gcd\n\n\nclass Fraction:\n    def __init__(self, num: int = 0, den: int = 1) -> None:\n        if not isinstance(num, int) or not isinstance(den, int):\n            raise TypeError(\"num and den must be int\")\n        if den == 0:\n            raise ValueError(\"den must be != 0\")\n        if den < 0:\n            num, den = -num, -den\n        g = gcd(abs(num), den)\n        self.num = num // g\n        self.den = den // g\n\n    @classmethod\n    def from_string(cls, text: str) -> \"Fraction\":\n        parts = text.split(\"/\")\n        if len(parts) not in (1, 2):\n            raise ValueError(f\"invalid fraction: {text!r}\")\n        try:\n            num = int(parts[0].strip())\n            den = int(parts[1].strip()) if len(parts) == 2 else 1\n        except ValueError:\n            raise ValueError(f\"invalid fraction: {text!r}\") from None\n        return cls(num, den)\n\n    @classmethod\n    def from_float(cls, x: float) -> \"Fraction\":\n        try:\n            num, den = x.as_integer_ratio()\n        except (OverflowError, ValueError):\n            raise ValueError(f\"invalid float: {x}\") from None\n        return cls(num, den)\n\n    def __str__(self) -> str:\n        return f\"{self.num}/{self.den}\"\n",
      hint: "Chuẩn hoá dấu <em>trước</em> khi chia gcd. <code>from_string(\"1/0\")</code> phải để <code>__init__</code> ném ValueError với thông điệp den — đừng nuốt mất lỗi đó. Với <code>from_float</code>, bắt <code>OverflowError</code> cho inf và <code>ValueError</code> cho nan."
    },
    {
      id: "matrix",
      title: "Matrix: defensive copy và copy nông/sâu",
      file: "matrix.py",
      brief: "Tự bảo vệ dữ liệu khi nhận vào, rồi quan sát copy.copy chia sẻ các hàng còn copy.deepcopy thì không.",
      tasks: [
        "<code>Matrix(rows)</code>: list rỗng hoặc không chữ nhật → <code>ValueError</code>; copy từng hàng vào <code>self._rows</code>.",
        "<code>shape()</code> trả <code>(số hàng, số cột)</code>.",
        "<code>get(i, j)</code> và <code>set(i, j, value)</code>; chỉ số ngoài phạm vi → <code>IndexError</code>.",
        "<code>__str__</code>: mỗi hàng một dòng, các giá trị cách nhau một dấu cách.",
        "Viết comment giải thích vì sao <code>copy.copy</code> chia sẻ <code>_rows</code> còn <code>deepcopy</code> thì không."
      ],
      expected: "1 (2, 2)\n9 2\n3 4\nTrue False",
      starter: "class Matrix:\n    def __init__(self, rows: list[list[float]]) -> None:\n        ...\n\n    def shape(self) -> tuple[int, int]:\n        ...\n\n    def get(self, i: int, j: int) -> float:\n        ...\n\n    def set(self, i: int, j: int, value: float) -> None:\n        ...\n\n    def __str__(self) -> str:\n        ...\n",
      tests: "import copy\n\ndata = [[1, 2], [3, 4]]\nm = Matrix(data)\nassert m.shape() == (2, 2), m.shape()\nassert m.get(0, 0) == 1\nassert m.get(1, 1) == 4\n\ndata[0][0] = 7\nassert m.get(0, 0) == 1, 'Matrix phai copy du lieu nhan vao'\n\nm.set(0, 0, 9)\nassert m.get(0, 0) == 9\nassert str(m).splitlines() == ['9 2', '3 4'], str(m).splitlines()\n\nfor i, j in [(2, 0), (0, 2)]:\n    try:\n        m.get(i, j)\n    except IndexError:\n        pass\n    else:\n        raise AssertionError('phai IndexError: ' + str((i, j)))\n\nfor bad in [[], [[1, 2], [3]]]:\n    try:\n        Matrix(bad)\n    except ValueError:\n        pass\n    else:\n        raise AssertionError('phai ValueError: ' + repr(bad))\n\ns = copy.copy(m)\nd = copy.deepcopy(m)\ns.set(0, 0, 5)\nassert m.get(0, 0) == 5, 'copy nong chia se _rows'\nassert s._rows is m._rows\n\nd.set(1, 1, 8)\nassert m.get(1, 1) == 4, 'deepcopy phai doc lap'\nassert d._rows is not m._rows\n",
      solution: "class Matrix:\n    def __init__(self, rows: list[list[float]]) -> None:\n        if not rows or not rows[0]:\n            raise ValueError(\"matrix must not be empty\")\n        width = len(rows[0])\n        if any(len(row) != width for row in rows):\n            raise ValueError(\"rows must have the same length\")\n        # defensive copy: moi hang la mot list rieng\n        # copy.copy chi tao Matrix moi nhung van dung chung self._rows;\n        # copy.deepcopy sao chep de quy ca _rows lan tung list hang ben trong.\n        self._rows = [list(row) for row in rows]\n\n    def shape(self) -> tuple[int, int]:\n        return len(self._rows), len(self._rows[0])\n\n    def get(self, i: int, j: int) -> float:\n        return self._rows[i][j]\n\n    def set(self, i: int, j: int, value: float) -> None:\n        self._rows[i][j] = value\n\n    def __str__(self) -> str:\n        return \"\\n\".join(\" \".join(str(v) for v in row) for row in self._rows)\n",
      hint: "Kiểm tra chữ nhật bằng cách so <code>len(row)</code> với <code>len(rows[0])</code>. Copy phòng thủ phải copy <em>từng hàng</em>, không chỉ <code>list(rows)</code> — nếu không, sửa list hàng của caller vẫn ảnh hưởng."
    }
  ],
  quiz: [
    {
      type: "mcq",
      ref: "copy",
      q: "Đoạn code sau in gì?",
      code: "a = [1, 2]\nb = a\nb.append(3)\nprint(a, a is b)",
      options: ["[1, 2] True", "[1, 2, 3] True", "[1, 2, 3] False", "[1, 2] False"],
      answer: 1,
      why: "Gán không copy. <code>a</code> và <code>b</code> là hai tên của cùng list, nên thấy cùng thay đổi và <code>is</code> trả True."
    },
    {
      type: "mcq",
      ref: "names",
      q: "Sau đoạn code, <code>x</code> và <code>y</code> là gì?",
      code: "x = [1, 2]\ny = x\ny = y + [3]",
      options: [
        "x = [1, 2, 3], y = [1, 2, 3]",
        "x = [1, 2], y = [1, 2, 3]",
        "x = [1, 2], y = [3]",
        "x = [1, 2, 3], y = [1, 2]"
      ],
      answer: 1,
      why: "<code>y + [3]</code> tạo list mới rồi gán lại tên y. Nếu là <code>y += [3]</code>, list cũ bị sửa và x cũng đổi."
    },
    {
      type: "mcq",
      ref: "names",
      q: "Với class <code>Point</code> chỉ có <code>__init__</code>, <code>Point(1, 2) == Point(1, 2)</code> trả gì?",
      options: ["True", "False", "TypeError", "None"],
      answer: 1,
      why: "Chưa có <code>__eq__</code>, nên <code>==</code> dùng identity từ <code>object</code>. Hai object khác nhau dù state giống nhau. Chương 06 sẽ định nghĩa <code>__eq__</code>."
    },
    {
      type: "mcq",
      ref: "init",
      q: "Hai Course tạo bằng <code>Course(\"A\")</code> và <code>Course(\"B\")</code> với <code>def __init__(self, name, students=[])</code> sẽ:",
      options: [
        "Mỗi course có list riêng.",
        "Dùng chung một list vì default tạo một lần lúc def.",
        "Lỗi vì default không được là list.",
        "Tự động copy list cho từng object."
      ],
      answer: 1,
      why: "Default argument được đánh giá một lần khi định nghĩa hàm. Cả hai instance trỏ vào cùng list. Dùng <code>None</code> rồi tạo list bên trong."
    },
    {
      type: "mcq",
      ref: "attrs",
      q: "Sau <code>a.count += 1</code> (count là class attribute = 2), điều gì xảy ra?",
      options: [
        "Class attribute tăng thành 3.",
        "Tất cả instance đều thấy 3.",
        "Instance a có count riêng = 3; class vẫn 2.",
        "AttributeError vì count chưa có trên instance."
      ],
      answer: 2,
      why: "Đọc <code>a.count</code> lấy 2 từ class, cộng 1, rồi <strong>gán</strong> qua instance — tạo instance attribute che class attribute. Muốn tăng chung phải viết <code>Student.count += 1</code>."
    },
    {
      type: "mcq",
      ref: "attrs",
      q: "Tham số đầu tiên của một <code>@classmethod</code> là gì?",
      options: ["<code>self</code> — object", "<code>cls</code> — class", "Không có tham số", "<code>obj</code> — instance"],
      answer: 1,
      why: "Classmethod nhận class làm tham số đầu, quy ước đặt là <code>cls</code>. Nhờ đó <code>cls(...)</code> tạo đúng kiểu kể cả khi gọi trên subclass."
    },
    {
      type: "mcq",
      ref: "copy",
      q: "Với <code>m</code> chứa <code>[[1, 2], [3, 4]]</code>, <code>s = copy.copy(m)</code> rồi <code>s._rows[0][0] = 9</code> thì <code>m</code> thấy gì?",
      options: [
        "m vẫn là 1 vì copy tạo object mới.",
        "m thấy 9 vì <code>_rows</code> được chia sẻ.",
        "m thấy 9 vì copy nông copy luôn từng hàng.",
        "TypeError vì copy không hỗ trợ."
      ],
      answer: 1,
      why: "Copy nông tạo Matrix mới nhưng <code>s._rows</code> vẫn là cùng list với <code>m._rows</code>, nên sửa phần tử ảnh hưởng cả hai. Deepcopy mới độc lập."
    },
    {
      type: "mcq",
      ref: "life",
      q: "Cách nào đúng để đảm bảo file được đóng kể cả khi có exception?",
      options: [
        "Viết <code>__del__</code> gọi <code>close()</code>.",
        "Gọi <code>close()</code> ở cuối hàm.",
        "Dùng context manager <code>with</code> với <code>__enter__</code>/<code>__exit__</code>.",
        "Gọi <code>gc.collect()</code> sau khi dùng."
      ],
      answer: 2,
      why: "<code>__del__</code> không đảm bảo thời điểm và có thể không chạy. <code>with</code> gọi <code>__exit__</code> trong mọi trường hợp, kể cả exception."
    },
    {
      type: "input",
      ref: "copy",
      q: "Đoạn code sau in ra gì?",
      code: "x = [1, 2]\ny = x\ny += [3]\nprint(x)",
      accept: ["[1, 2, 3]"],
      placeholder: "nhập list in ra",
      why: "Với list, <code>+=</code> sửa tại chỗ (<code>__iadd__</code>), không tạo list mới. Vì x và y cùng object, x cũng thành [1, 2, 3]."
    }
  ]
});
