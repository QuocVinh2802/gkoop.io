window.OOP_DATA.lectures.push({
  id: "07",
  num: "07",
  short: "Kế thừa",
  title: "Kế thừa",
  en: "Inheritance",
  blurb: "Kế thừa là công cụ mạnh nhất và cũng dễ lạm dụng nhất. Chương này đi từ mã trùng lặp, qua MRO và super(), đến các câu hỏi khó: khi nào IS-A thật sự đúng, khi nào nên dùng composition, và vì sao Square kế thừa Rectangle có thể phá chương trình.",
  goals: [
    "Nhận ra mã trùng lặp và chuyển thành hierarchy đúng.",
    "Giải thích method lookup theo MRO; dùng super() để mở rộng thay vì copy.",
    "Khởi tạo hierarchy đúng thứ tự và tránh object nửa vời.",
    "Dùng isinstance/issubclass/object đúng; hiểu _attr và __attr trong subclass.",
    "Áp dụng phép thử IS-A, ưu tiên composition, và nhận diện vi phạm LSP."
  ],
  sections: [
    {
      id: "why",
      kind: "theory",
      title: "Từ mã trùng lặp đến kế thừa",
      blocks: [
        { t: "p", html: "Hai class Engineer và Manager có phần lớn code giống nhau: cùng name, salary, cùng cách cài đặt describe. Copy-paste nghĩa là mỗi lần sửa quy tắc phải sửa hai nơi, và test phải phủ cả hai. Kế thừa đưa phần chung về một class cha." },
        { t: "code", code: "class Engineer:\n    def __init__(self, name: str, salary: float, level: int) -> None:\n        self.name = name\n        self.salary = salary\n        self.level = level\n\n    def pay(self) -> float:\n        return self.salary\n\n    def describe(self) -> str:\n        return f\"{self.name}: {self.pay()}\"\n\nclass Manager:\n    def __init__(self, name: str, salary: float, bonus: float) -> None:\n        self.name = name\n        self.salary = salary\n        self.bonus = bonus\n\n    def pay(self) -> float:\n        return self.salary + self.bonus\n\n    def describe(self) -> str:\n        return f\"{self.name}: {self.pay()}\"", caption: "Cùng name/salary/describe, khác level/bonus và pay. Đây là ứng viên cho một base class." },
        { t: "p", html: "<strong>Base class</strong> (superclass, parent) là khái niệm chung — Employee. <strong>Derived class</strong> (subclass, child) là một loại cụ thể — Manager, Engineer. Subclass thừa hưởng attribute và method, có thể thêm mới hoặc override." },
        { t: "code", code: "class Employee:\n    def __init__(self, name: str, salary: float) -> None:\n        self.name = name\n        self.salary = salary\n\n    def pay(self) -> float:\n        return self.salary\n\n    def describe(self) -> str:\n        return f\"{self.name} earns {self.pay():,.0f}\"\n\nclass Engineer(Employee):\n    pass\n\ne = Engineer(\"An\", 30_000_000)\nprint(e.describe())  # An earns 30,000,000\nprint(e.pay())       # 30000000" },
        { t: "diagram", caption: "UML generalization: đường liền + tam giác rỗng chỉ về lớp tổng quát. Thành viên kế thừa không vẽ lại; method bị override thì vẽ lại.", spec: {
          width: 680, height: 300,
          boxes: [
            { x: 245, y: 16, w: 200, name: "Employee", attrs: ["+ name: str", "+ salary: float"], ops: ["+ pay(): float", "+ describe(): str"] },
            { x: 40, y: 190, w: 180, name: "Manager", attrs: ["+ bonus: float"], ops: ["+ pay(): float"] },
            { x: 465, y: 190, w: 180, name: "Engineer", attrs: ["+ level: int"], ops: ["+ promote(): None"] }
          ],
          edges: [
            { type: "inherit", x1: 130, y1: 190, x2: 280, y2: 132, label: "is a" },
            { type: "inherit", x1: 555, y1: 190, x2: 410, y2: 132, label: "is a" }
          ]
        } },
        { t: "note", tone: "key", html: "Chỉ dùng kế thừa cho <strong>IS-A</strong>: “mọi Manager là một Employee” đúng trong miền bài toán, và object Manager dùng được ở mọi nơi cần Employee. Nếu câu đó không đúng, hãy dùng composition." }
      ]
    },
    {
      id: "mro",
      kind: "theory",
      title: "Method lookup, override và super()",
      blocks: [
        { t: "p", html: "<code>e.describe()</code> tìm trong class thật của object trước, rồi các base theo <strong>MRO</strong> (method resolution order), dừng ở kết quả đầu tiên. MRO của class một base rất trực quan: Engineer → Employee → object." },
        { t: "code", code: "print([c.__name__ for c in Engineer.__mro__])\n# ['Engineer', 'Employee', 'object']" },
        { t: "p", html: "Bên trong một method, <code>self.pay()</code> lại tra cứu từ class thật của object. Vì vậy <code>describe()</code> viết một lần trong Employee vẫn gọi đúng <code>pay()</code> của Intern hay Manager. Đây chính là đa hình qua kế thừa." },
        { t: "code", code: "from typing import override\n\nclass Intern(Employee):\n    @override\n    def pay(self) -> float:\n        return self.salary * 0.5\n\ni = Intern(\"Binh\", 10_000_000)\nprint(i.pay())       # 5000000.0\nprint(i.describe())  # Binh earns 5,000,000" },
        { t: "p", html: "Override là định nghĩa method cùng tên (và cùng chữ ký) trong subclass. Nếu muốn <em>mở rộng</em> chứ không thay thế, gọi <code>super().method(...)</code>. Gọi <code>self.describe()</code> trong chính <code>describe</code> sẽ đệ quy vô hạn." },
        { t: "code", code: "class Engineer(Employee):\n    @override\n    def describe(self) -> str:\n        base = super().describe()\n        return base + \" (engineer)\"\n\ne = Engineer(\"An\", 30_000_000)\nprint(e.describe())  # An earns 30,000,000 (engineer)" },
        { t: "sim", id: "mro" },
        { t: "note", tone: "warn", html: "<code>@override</code> (Python 3.12+) không bắt buộc nhưng rất hữu ích: nó đánh dấu ý định và mypy sẽ báo nếu base class không có method tương ứng. Đổi tên method ở base mà quên subclass là lỗi âm thầm nếu không có nó." }
      ]
    },
    {
      id: "init",
      kind: "theory",
      title: "Khởi tạo trong hierarchy và protected attribute",
      blocks: [
        { t: "p", html: "Python chỉ gọi <strong>một</strong> <code>__init__</code>: bản tìm thấy đầu tiên trong MRO. Nếu subclass có <code>__init__</code>, base <code>__init__</code> không tự chạy. Phải gọi <code>super().__init__(...)</code> trước khi gán phần mới." },
        { t: "code", code: "class Person:\n    def __init__(self, name: str) -> None:\n        print(\"Person.__init__\")\n        self.name = name\n\nclass Student(Person):\n    def __init__(self, name: str, sid: str) -> None:\n        print(\"Student.__init__ begins\")\n        super().__init__(name)\n        self.sid = sid\n        print(\"Student.__init__ ends\")\n\ns = Student(\"An\", \"S01\")\n# Student.__init__ begins\n# Person.__init__\n# Student.__init__ ends\nprint(vars(s))  # {'name': 'An', 'sid': 'S01'}" },
        { t: "compare", wrongTitle: "Quên super().__init__", wrongCode: "class Manager(Employee):\n    def __init__(self, name, salary, bonus):\n        self.bonus = bonus\n\nm = Manager(\"Chi\", 40, 10)\nprint(m.pay())\n# AttributeError: no attribute 'salary'", wrongNote: "Object chỉ có bonus; phần Employee chưa được khởi tạo. Đây là object nửa vời.", rightTitle: "Khởi tạo base trước", rightCode: "class Manager(Employee):\n    def __init__(self, name, salary, bonus):\n        super().__init__(name, salary)\n        self.bonus = bonus\n\nm = Manager(\"Chi\", 40, 10)\nprint(m.pay())  # 40", rightNote: "<code>super().__init__</code> đặt phần chung; sau đó mới gán phần riêng." },
        { t: "p", html: "<code>_attr</code> được chia sẻ với subclass (quy ước “protected”). <code>__attr</code> bị mangle theo tên class nơi nó được viết, nên subclass truy cập bằng <code>self.__attr</code> sẽ tạo/lookup một tên khác và thường gây <code>AttributeError</code>. Nếu subclass cần dùng, hãy chọn <code>_attr</code>." },
        { t: "code", code: "class Employee:\n    def __init__(self, salary: float) -> None:\n        self._salary = salary\n\n    @property\n    def salary(self) -> float:\n        return self._salary\n\nclass Manager(Employee):\n    def raise_pay(self, pct: float) -> None:\n        self._salary *= 1 + pct / 100\n\nm = Manager(40)\nm.raise_pay(25)\nprint(m.salary)  # 50.0" },
        { t: "compare", wrongTitle: "__salary trong subclass", wrongCode: "class Employee:\n    def __init__(self, salary):\n        self.__salary = salary\n\nclass Manager(Employee):\n    def raise_pay(self, pct):\n        self.__salary *= 1 + pct / 100\n\nm = Manager(40)\nm.raise_pay(25)\n# AttributeError: _Manager__salary", wrongNote: "Trong Manager, <code>__salary</code> được mangle thành <code>_Manager__salary</code>; attribute thật là <code>_Employee__salary</code>.", rightTitle: "Dùng _salary", rightCode: "class Employee:\n    def __init__(self, salary):\n        self._salary = salary\n\nclass Manager(Employee):\n    def raise_pay(self, pct):\n        self._salary *= 1 + pct / 100", rightNote: "Một gạch dưới là mức chia sẻ đúng cho hierarchy." },
        { t: "p", html: "Hierarchy có thể có nhiều tầng (ví dụ <code>Square → Rectangle → Shape → object</code>). Base giữ <code>describe()</code> gọi <code>self.area()</code>; mỗi lớp con chỉ override phần riêng và có thể tái sử dụng code từ lớp cha trực tiếp." },
        { t: "code", code: "import math\nfrom typing import override\n\nclass Shape:\n    def __init__(self, name: str) -> None:\n        self.name = name\n\n    def area(self) -> float:\n        return 0.0\n\n    def describe(self) -> str:\n        return f\"{self.name}: area {self.area():.2f}\"\n\nclass Circle(Shape):\n    def __init__(self, r: float) -> None:\n        super().__init__(\"Circle\")\n        self.r = r\n\n    @override\n    def area(self) -> float:\n        return math.pi * self.r ** 2\n\nclass Rectangle(Shape):\n    def __init__(self, w: float, h: float) -> None:\n        super().__init__(\"Rectangle\")\n        self.w, self.h = w, h\n\n    @override\n    def area(self) -> float:\n        return self.w * self.h\n\nclass Square(Rectangle):\n    def __init__(self, side: float) -> None:\n        super().__init__(side, side)\n        self.name = \"Square\"\n\nfor sh in [Circle(1), Rectangle(2, 3), Square(2)]:\n    print(sh.describe())\n# Circle: area 3.14 / Rectangle: area 6.00 / Square: area 4.00", caption: "Một vòng lặp gọi sh.describe(), nhưng mỗi object chạy đúng area() của mình." }
      ]
    },
    {
      id: "isinstance",
      kind: "theory",
      title: "isinstance, issubclass và object",
      blocks: [
        { t: "p", html: "<code>isinstance(obj, C)</code> hỏi obj có phải C hoặc subclass của C không. <code>issubclass(D, C)</code> kiểm tra D có phải subclass của C (hoặc chính C) không. <code>type(obj) == C</code> <strong>bỏ qua</strong> kế thừa, nên gần như luôn là lựa chọn sai khi làm việc với hierarchy." },
        { t: "code", code: "m = Manager(\"Chi\", 40, 10)\ne = Employee(\"An\", 30)\nprint(isinstance(m, Manager))         # True\nprint(isinstance(m, Employee))        # True\nprint(isinstance(e, Manager))         # False\nprint(issubclass(Manager, Employee))  # True\nprint(type(m) == Employee)            # False\nprint(type(m).__name__)               # Manager" },
        { t: "p", html: "Mọi class đều ngầm kế thừa <code>object</code>. Nó cung cấp các special method mặc định: <code>__init__</code>, <code>__repr__</code>, <code>__eq__</code> theo identity, <code>__hash__</code>… Chương 06 là câu chuyện override những mặc định này." },
        { t: "code", code: "class Course:\n    pass\n\nc = Course()\nprint(Course.__bases__)        # (<class 'object'>,)\nprint(isinstance(c, object))   # True\nprint(isinstance(42, object))  # True\nprint(c == c, c == Course())   # True False" },
        { t: "note", tone: "warn", html: "Nhiều <code>isinstance</code> rải rác trên class tự viết là mùi thiết kế: bạn đang viết lại đa hình bằng if/else. Hãy để mỗi subclass tự cài hành vi. <code>isinstance</code> vẫn hữu ích khi cần xử lý kiểu dựng sẵn hoặc ở biên hệ thống." }
      ]
    },
    {
      id: "isa",
      kind: "theory",
      title: "IS-A vs HAS-A, LSP và các bẫy",
      blocks: [
        { t: "p", html: "Phép thử: <em>“mọi X là một Y, và X hoạt động được ở mọi nơi cần Y”</em>, đồng thời lớp cha Y được thiết kế để mở rộng. Nếu chỉ đúng vế “X cần một vài dòng code của Y”, đó là HAS-A, không phải kế thừa. Kế thừa là coupling mạnh nhất: subclass phụ thuộc vào chi tiết của base; còn composition (HAS-A) cho phép hoán đổi thành phần linh hoạt lúc chạy." },
        { t: "p", html: "Ví dụ kinh điển: Stack kế thừa list sẽ thừa hưởng <code>insert</code>, <code>sort</code>, <code>s[0] = ...</code> — tất cả đều phá quy tắc LIFO. Stack <strong>có</strong> một list, không <strong>là</strong> một list." },
        { t: "compare", wrongTitle: "Stack IS-A list", wrongCode: "class Stack(list[int]):\n    def push(self, x: int) -> None:\n        self.append(x)\n\ns = Stack()\ns.push(1)\ns.push(2)\ns.insert(0, 99)  # phá LIFO\nprint(s)          # [99, 1, 2]", wrongNote: "Mọi method của list đều lộ ra, không có gì bảo vệ quy tắc của stack.", rightTitle: "Stack HAS-A list", rightCode: "class Stack:\n    def __init__(self) -> None:\n        self._items: list[int] = []\n\n    def push(self, x: int) -> None:\n        self._items.append(x)\n\n    def pop(self) -> int:\n        return self._items.pop()\n\ns = Stack()\ns.push(1)\ns.push(2)\nprint(s.pop())  # 2\ns.insert(0, 99)  # AttributeError", rightNote: "Chỉ lộ interface của stack; cài đặt bên trong đổi được mà không phá client." },
        { t: "p", html: "<strong>Liskov Substitution Principle:</strong> code viết cho base phải chạy đúng với mọi object của subclass. Đây là ràng buộc về <em>hành vi</em>, không phải chữ ký — nên ruff và mypy có thể không báo gì." },
        { t: "code", code: "class Rectangle:\n    def __init__(self, w: float, h: float) -> None:\n        self.w, self.h = w, h\n\n    def set_width(self, w: float) -> None:\n        self.w = w\n\n    def set_height(self, h: float) -> None:\n        self.h = h\n\n    def area(self) -> float:\n        return self.w * self.h\n\nclass Square(Rectangle):\n    def __init__(self, side: float) -> None:\n        super().__init__(side, side)\n\n    def set_width(self, w: float) -> None:\n        self.w = self.h = w\n\n    def set_height(self, h: float) -> None:\n        self.w = self.h = h\n\ndef stretch(r: Rectangle) -> float:\n    r.set_width(r.w * 2)\n    return r.area()\n\nprint(stretch(Rectangle(2, 3)))  # 12\nprint(stretch(Square(3)))        # 36, không phải 18" },
        { t: "p", html: "Square phá kỳ vọng của Rectangle: set_width chỉ đổi chiều rộng. Trong toán học, hình vuông là hình chữ nhật; trong kiểu <em>mutable</em>, nó không thay thế được. Hai cách sửa: làm shape bất biến (không setter, <code>with_size</code> trả object mới), hoặc để Square và Rectangle là hai sibling dưới một Shape chung." },
        { t: "compare", wrongTitle: "Override đổi chữ ký", wrongCode: "class Employee:\n    def pay(self) -> float:\n        return 1000.0\n\nclass Manager(Employee):\n    def pay(self, bonus: float) -> float:\n        return 1000.0 + bonus\n\nstaff = [Employee(), Manager()]\nfor p in staff:\n    print(p.pay())  # TypeError ở phần tử 2", wrongNote: "Code viết cho base gọi <code>pay()</code> không tham số; subclass không thay thế được.", rightTitle: "Giữ nguyên chữ ký", rightCode: "class Manager(Employee):\n    def __init__(self, bonus: float) -> None:\n        super().__init__()\n        self.bonus = bonus\n\n    def pay(self) -> float:\n        return super().pay() + self.bonus\n\nstaff = [Employee(), Manager(200)]\nfor p in staff:\n    print(p.pay())  # 1000.0, 1200.0", rightNote: "Thêm dữ liệu qua <code>__init__</code>, không thêm tham số vào method bị override." },
        {
          t: "list",
          items: [
            "Kế thừa chỉ để tái sử dụng code (Stack kế thừa list).",
            "Quên <code>super().__init__</code> → object thiếu attribute.",
            "Override đổi chữ ký hoặc kiểu trả về; mypy báo <code>[override]</code>.",
            "Gọi <code>Employee.pay(self)</code> thay vì <code>super().pay()</code> — sẽ hỏng khi đa kế thừa.",
            "Dùng <code>__attr</code> khi subclass cần truy cập.",
            "Kiểm tra <code>type(x) == Employee</code> thay vì <code>isinstance</code>.",
            "Hierarchy quá sâu (nên giữ nông khoảng 2–3 tầng), khó theo dõi.",
            "Subclass phá cam kết hành vi của base (LSP)."
          ],
          ordered: true
        },
        { t: "quote", text: "Favor object composition over class inheritance.", cite: "Gang of Four, Design Patterns (1994)" }
      ]
    }
  ],
  exercises: [
    {
      id: "people",
      title: "Person, Student và Lecturer",
      file: "people.py",
      brief: "Xây một hierarchy nhỏ đúng chuẩn: base giữ phần chung, subclass thêm dữ liệu và mở rộng describe bằng super().",
      tasks: [
        "<code>Person(name, birth_year)</code>; tên rỗng → <code>ValueError</code>; <code>describe()</code> → <code>\"An (2005)\"</code>.",
        "<code>Student(Person)</code> thêm <code>sid</code>, <code>gpa</code>; GPA ngoài 0..4 → <code>ValueError(\"invalid GPA: 4.5\")</code>.",
        "<code>Lecturer(Person)</code> thêm <code>title</code>, <code>courses</code> rỗng; <code>add_course</code> trùng mã → <code>ValueError</code>.",
        "Subclass gọi <code>super().__init__</code> trước và mở rộng <code>describe</code> bằng <code>super().describe()</code>.",
        "Định dạng: student <code>&lt;base&gt; | student &lt;sid&gt;, GPA &lt;gpa:.2f&gt;</code>; lecturer <code>&lt;title&gt; &lt;base&gt; | courses: &lt;codes&gt;</code> hoặc <code>none</code>.",
        "Đánh dấu override bằng <code>@override</code>."
      ],
      expected: "An (2005) | student 23127001, GPA 3.50\nDr. Hoang (1985) | courses: CSC10003, CSC10002\nTrue\nError: invalid GPA: 4.5",
      starter: "from typing import override\n\n\nclass Person:\n    def __init__(self, name: str, birth_year: int) -> None:\n        ...\n\n    def describe(self) -> str:\n        ...\n\n\nclass Student(Person):\n    def __init__(self, name: str, birth_year: int,\n                 sid: str, gpa: float) -> None:\n        ...\n\n    @override\n    def describe(self) -> str:\n        ...\n\n\nclass Lecturer(Person):\n    def __init__(self, name: str, birth_year: int, title: str) -> None:\n        ...\n\n    def add_course(self, code: str) -> None:\n        ...\n\n    @override\n    def describe(self) -> str:\n        ...\n",
      tests: "an = Student('An', 2005, '23127001', 3.5)\nhoang = Lecturer('Hoang', 1985, 'Dr.')\nhoang.add_course('CSC10003')\nhoang.add_course('CSC10002')\n\nassert an.describe() == 'An (2005) | student 23127001, GPA 3.50', an.describe()\nassert hoang.describe() == 'Dr. Hoang (1985) | courses: CSC10003, CSC10002', hoang.describe()\nassert isinstance(hoang, Person) is True\nassert isinstance(an, Lecturer) is False\n\nempty = Lecturer('Binh', 1990, 'MSc.')\nassert empty.describe() == 'MSc. Binh (1990) | courses: none', empty.describe()\n\ntry:\n    Student('Binh', 2005, '23127002', 4.5)\nexcept ValueError as err:\n    assert 'invalid GPA: 4.5' in str(err), str(err)\nelse:\n    raise AssertionError('GPA 4.5 phai ValueError')\n\ntry:\n    hoang.add_course('CSC10003')\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('course trung phai ValueError')\n\ntry:\n    Person('', 2005)\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('ten rong phai ValueError')\n\nassert isinstance(Student('X', 2000, '1', 4), Person)\n",
      solution: "from typing import override\n\n\nclass Person:\n    def __init__(self, name: str, birth_year: int) -> None:\n        if not name.strip():\n            raise ValueError(\"name must not be empty\")\n        self.name = name\n        self.birth_year = birth_year\n\n    def describe(self) -> str:\n        return f\"{self.name} ({self.birth_year})\"\n\n\nclass Student(Person):\n    def __init__(self, name: str, birth_year: int,\n                 sid: str, gpa: float) -> None:\n        super().__init__(name, birth_year)\n        if not 0 <= gpa <= 4:\n            raise ValueError(f\"invalid GPA: {gpa}\")\n        self.sid = sid\n        self.gpa = gpa\n\n    @override\n    def describe(self) -> str:\n        return f\"{super().describe()} | student {self.sid}, GPA {self.gpa:.2f}\"\n\n\nclass Lecturer(Person):\n    def __init__(self, name: str, birth_year: int, title: str) -> None:\n        super().__init__(name, birth_year)\n        self.title = title\n        self.courses: list[str] = []\n\n    def add_course(self, code: str) -> None:\n        if code in self.courses:\n            raise ValueError(f\"duplicate course: {code}\")\n        self.courses.append(code)\n\n    @override\n    def describe(self) -> str:\n        codes = \", \".join(self.courses) if self.courses else \"none\"\n        return f\"{self.title} {super().describe()} | courses: {codes}\"\n",
      hint: "Gọi <code>super().__init__</code> ngay dòng đầu để object hợp lệ trước khi kiểm tra phần riêng. Trong describe của Lecturer, <code>super().describe()</code> trả “Hoang (1985)”; ghép title phía trước."
    },
    {
      id: "accounts",
      title: "Account, SavingsAccount, CheckingAccount",
      file: "accounts.py",
      brief: "Base giữ invariant chung, một subclass thêm lãi, một subclass mở rộng quy tắc rút tiền — nhưng vẫn giữ nguyên chữ ký.",
      tasks: [
        "<code>Account(owner, balance=0.0)</code>; property <code>balance</code> chỉ đọc; <code>_balance</code> protected.",
        "<code>deposit(amount)</code>: amount ≤ 0 → <code>ValueError</code>; <code>withdraw(amount)</code>: amount ≤ 0 hoặc vượt số dư → <code>ValueError</code>.",
        "<code>SavingsAccount(owner, balance=0.0, rate=0.05)</code> với <code>add_interest() -> float</code>: cộng lãi và trả số lãi.",
        "<code>CheckingAccount(owner, balance=0.0, overdraft=500.0)</code> override <code>withdraw</code>: cho phép âm tới <code>-overdraft</code>.",
        "<code>__str__</code> chỉ viết trong Account, dùng <code>type(self).__name__</code>.",
        "Thông điệp lỗi overdraft: <code>overdraft limit exceeded for 700.00</code>."
      ],
      expected: "50.0\nSavingsAccount(An, 350.00)\nError: overdraft limit exceeded for 700.00\nCheckingAccount(Binh, -300.00)",
      starter: "from typing import override\n\n\nclass Account:\n    def __init__(self, owner: str, balance: float = 0.0) -> None:\n        ...\n\n    @property\n    def balance(self) -> float:\n        ...\n\n    def deposit(self, amount: float) -> None:\n        ...\n\n    def withdraw(self, amount: float) -> None:\n        ...\n\n    def __str__(self) -> str:\n        ...\n\n\nclass SavingsAccount(Account):\n    def __init__(self, owner: str, balance: float = 0.0,\n                 rate: float = 0.05) -> None:\n        ...\n\n    def add_interest(self) -> float:\n        ...\n\n\nclass CheckingAccount(Account):\n    def __init__(self, owner: str, balance: float = 0.0,\n                 overdraft: float = 500.0) -> None:\n        ...\n\n    @override\n    def withdraw(self, amount: float) -> None:\n        ...\n",
      tests: "s = SavingsAccount('An', 1000, rate=0.05)\ninterest = s.add_interest()\nassert interest == 50.0, interest\nassert s.balance == 1050.0\n\nc = CheckingAccount('Binh', 100, overdraft=500)\nc.withdraw(400)\nassert c.balance == -300.0, c.balance\n\ns.withdraw(700)\nassert s.balance == 350.0, s.balance\ntry:\n    c.withdraw(700)\nexcept ValueError as err:\n    assert 'overdraft' in str(err), str(err)\nelse:\n    raise AssertionError('rut 700 phai ValueError')\n\nassert str(s) == 'SavingsAccount(An, 350.00)', str(s)\nassert str(c) == 'CheckingAccount(Binh, -300.00)', str(c)\n\nfor amount in [0, -1]:\n    try:\n        c.deposit(amount)\n    except ValueError:\n        pass\n    else:\n        raise AssertionError('deposit am phai ValueError')\n\nc2 = CheckingAccount('Chi', 100, overdraft=50)\ntry:\n    c2.withdraw(200)\nexcept ValueError as err:\n    assert 'overdraft limit exceeded for 200.00' in str(err), str(err)\nelse:\n    raise AssertionError('vuot overdraft phai ValueError')\nassert c2.balance == 100\n\ntry:\n    s.balance = 0\nexcept AttributeError:\n    pass\nelse:\n    raise AssertionError('balance phai read-only')\n\nassert isinstance(c, Account)\n",
      solution: "from typing import override\n\n\nclass Account:\n    def __init__(self, owner: str, balance: float = 0.0) -> None:\n        self._owner = owner\n        if balance < 0:\n            raise ValueError(\"balance must be >= 0\")\n        self._balance = float(balance)\n\n    @property\n    def balance(self) -> float:\n        return self._balance\n\n    def deposit(self, amount: float) -> None:\n        if amount <= 0:\n            raise ValueError(\"amount must be > 0\")\n        self._balance += amount\n\n    def withdraw(self, amount: float) -> None:\n        if amount <= 0:\n            raise ValueError(\"amount must be > 0\")\n        if amount > self._balance:\n            raise ValueError(\"insufficient funds\")\n        self._balance -= amount\n\n    def __str__(self) -> str:\n        return f\"{type(self).__name__}({self._owner}, {self._balance:.2f})\"\n\n\nclass SavingsAccount(Account):\n    def __init__(self, owner: str, balance: float = 0.0,\n                 rate: float = 0.05) -> None:\n        super().__init__(owner, balance)\n        self.rate = rate\n\n    def add_interest(self) -> float:\n        interest = self._balance * self.rate\n        self._balance += interest\n        return interest\n\n\nclass CheckingAccount(Account):\n    def __init__(self, owner: str, balance: float = 0.0,\n                 overdraft: float = 500.0) -> None:\n        super().__init__(owner, balance)\n        self.overdraft = overdraft\n\n    @override\n    def withdraw(self, amount: float) -> None:\n        if amount <= 0:\n            raise ValueError(\"amount must be > 0\")\n        if self._balance - amount < -self.overdraft:\n            raise ValueError(f\"overdraft limit exceeded for {amount:.2f}\")\n        self._balance -= amount\n",
      hint: "CheckingAccount không nên gọi <code>super().withdraw</code> vì quy tắc khác (base chặn số dư âm); nhưng phải giữ cùng chữ ký và cùng loại exception. <code>__str__</code> chỉ viết một lần trong Account và lấy tên lớp động bằng <code>type(self).__name__</code>."
    },
    {
      id: "shapes",
      title: "Mở rộng Shape với Triangle và perimeter()",
      file: "shapes.py",
      brief: "Thêm chu vi vào hierarchy Shape, cài đặt Triangle bằng công thức Heron, và sắp xếp danh sách đa hình không dùng <code>isinstance</code>.",
      tasks: [
        "<code>Shape(name)</code> có <code>area() -&gt; 0.0</code>, <code>perimeter() -&gt; 0.0</code>, và <code>describe()</code> trả chuỗi <code>f\"{self.name:&lt;9} area={self.area():6.2f} perimeter={self.perimeter():6.2f}\"</code>.",
        "<code>Circle(r)</code> và <code>Rectangle(w, h)</code> kiểm tra kích thước &le; 0 → <code>ValueError</code>; override cả <code>area()</code> và <code>perimeter()</code>.",
        "<code>Triangle(a, b, c)</code>: cạnh &le; 0 hoặc vi phạm bất đẳng thức tam giác → <code>ValueError(f\"not a triangle: {a}, {b}, {c}\")</code>; diện tích theo công thức Heron.",
        "<code>sort_by_area(shapes: list[Shape]) -&gt; list[Shape]</code> dùng <code>sorted(key=...)</code>, không dùng <code>isinstance</code>.",
        "Đánh dấu mọi method override bằng <code>@override</code>."
      ],
      expected: "Triangle  area=  6.00 perimeter= 12.00\nCircle    area= 12.57 perimeter= 12.57\nRectangle area= 20.00 perimeter= 18.00\nError: not a triangle: 1, 2, 3",
      starter: "import math\nfrom typing import override\n\n\nclass Shape:\n    def __init__(self, name: str) -> None:\n        ...\n\n    def area(self) -> float:\n        ...\n\n    def perimeter(self) -> float:\n        ...\n\n    def describe(self) -> str:\n        ...\n\n\nclass Circle(Shape):\n    def __init__(self, r: float) -> None:\n        ...\n\n    @override\n    def area(self) -> float:\n        ...\n\n    @override\n    def perimeter(self) -> float:\n        ...\n\n\nclass Rectangle(Shape):\n    def __init__(self, w: float, h: float) -> None:\n        ...\n\n    @override\n    def area(self) -> float:\n        ...\n\n    @override\n    def perimeter(self) -> float:\n        ...\n\n\nclass Triangle(Shape):\n    def __init__(self, a: float, b: float, c: float) -> None:\n        ...\n\n    @override\n    def area(self) -> float:\n        ...\n\n    @override\n    def perimeter(self) -> float:\n        ...\n\n\ndef sort_by_area(shapes: list[Shape]) -> list[Shape]:\n    ...\n",
      tests: "shapes = [Rectangle(4, 5), Triangle(3, 4, 5), Circle(2)]\nordered = sort_by_area(shapes)\nassert [s.name for s in ordered] == ['Triangle', 'Circle', 'Rectangle'], [s.name for s in ordered]\nassert ordered[0].describe() == 'Triangle  area=  6.00 perimeter= 12.00', ordered[0].describe()\nassert ordered[1].describe() == 'Circle    area= 12.57 perimeter= 12.57', ordered[1].describe()\nassert ordered[2].describe() == 'Rectangle area= 20.00 perimeter= 18.00', ordered[2].describe()\n\ntry:\n    Triangle(1, 2, 3)\nexcept ValueError as err:\n    assert 'not a triangle: 1, 2, 3' in str(err), str(err)\nelse:\n    raise AssertionError('1, 2, 3 khong phai tam giac')\n\nfor bad in [(0,), (-1,)]:\n    try:\n        Circle(*bad)\n    except ValueError:\n        pass\n    else:\n        raise AssertionError('Circle <= 0 phai ValueError')\n\ntry:\n    Rectangle(0, 5)\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('Rectangle <= 0 phai ValueError')\n",
      solution: "import math\nfrom typing import override\n\n\nclass Shape:\n    def __init__(self, name: str) -> None:\n        self.name = name\n\n    def area(self) -> float:\n        return 0.0\n\n    def perimeter(self) -> float:\n        return 0.0\n\n    def describe(self) -> str:\n        return f\"{self.name:<9} area={self.area():6.2f} perimeter={self.perimeter():6.2f}\"\n\n\nclass Circle(Shape):\n    def __init__(self, r: float) -> None:\n        if r <= 0:\n            raise ValueError(\"radius must be > 0\")\n        super().__init__(\"Circle\")\n        self.r = r\n\n    @override\n    def area(self) -> float:\n        return math.pi * self.r ** 2\n\n    @override\n    def perimeter(self) -> float:\n        return 2 * math.pi * self.r\n\n\nclass Rectangle(Shape):\n    def __init__(self, w: float, h: float) -> None:\n        if w <= 0 or h <= 0:\n            raise ValueError(\"sides must be > 0\")\n        super().__init__(\"Rectangle\")\n        self.w = w\n        self.h = h\n\n    @override\n    def area(self) -> float:\n        return self.w * self.h\n\n    @override\n    def perimeter(self) -> float:\n        return 2 * (self.w + self.h)\n\n\nclass Triangle(Shape):\n    def __init__(self, a: float, b: float, c: float) -> None:\n        if a <= 0 or b <= 0 or c <= 0 or a + b <= c or a + c <= b or b + c <= a:\n            raise ValueError(f\"not a triangle: {a}, {b}, {c}\")\n        super().__init__(\"Triangle\")\n        self.a = a\n        self.b = b\n        self.c = c\n\n    @override\n    def area(self) -> float:\n        s = self.perimeter() / 2\n        return math.sqrt(s * (s - self.a) * (s - self.b) * (s - self.c))\n\n    @override\n    def perimeter(self) -> float:\n        return self.a + self.b + self.c\n\n\ndef sort_by_area(shapes: list[Shape]) -> list[Shape]:\n    return sorted(shapes, key=lambda shape: shape.area())\n",
      hint: "<code>Shape.describe()</code> chỉ cần gọi <code>self.area()</code> và <code>self.perimeter()</code> — nhờ dynamic dispatch, các lớp con không cần viết lại <code>describe()</code>."
    },
    {
      id: "lsp",
      title: "Phân tích LSP: Square và Rectangle",
      file: "lsp.md",
      manual: true,
      brief: "Bài tập lý luận, không chấm tự động. Mục tiêu là giải thích được vì sao lỗi này không bị ruff/mypy bắt.",
      tasks: [
        "Chạy lại ví dụ Rectangle/Square trong đầu hoặc trong file nháp; ghi lại vì sao <code>stretch(Square(3))</code> trả 36 thay vì 18.",
        "Chỉ ra cam kết nào của Rectangle bị Square phá.",
        "Giải thích vì sao ruff và mypy không báo lỗi (gợi ý: chữ ký giống nhau, hành vi khác).",
        "Đề xuất hai cách sửa: immutable shape, hoặc Square/Rectangle là sibling dưới Shape.",
        "Nêu một ví dụ khác trong miền bài toán của bạn nơi IS-A đúng về ngôn ngữ nhưng sai về hành vi."
      ],
      checklist: [
        "Giải thích được set_width của Rectangle ngụ ý chỉ đổi chiều rộng.",
        "Chỉ ra stretch giả định w và h độc lập.",
        "Nói rõ LSP là ràng buộc hành vi, không phải chữ ký.",
        "Đề xuất immutable <code>with_size(w, h)</code> trả object mới.",
        "Đề xuất Square và Rectangle là sibling dưới Shape.",
        "Có ít nhất một ví dụ ngoài hình học."
      ],
      hint: "Đọc lại mục “Favor composition over inheritance” và ví dụ Stack. Câu hỏi trung tâm: nếu client chỉ biết Rectangle, nó được phép giả định gì? Subclass có quyền làm yếu cam kết đó không?"
    }
  ],
  quiz: [
    {
      type: "mcq",
      ref: "mro",
      q: "MRO của <code>Engineer(Employee)</code> là gì?",
      options: [
        "Employee → Engineer → object",
        "Engineer → Employee → object",
        "Engineer → object → Employee",
        "Chỉ Engineer → object"
      ],
      answer: 1,
      why: "Tra cứu bắt đầu từ class thật của object, rồi base gần nhất, cuối cùng là object. <code>Engineer.__mro__</code> cho đúng thứ tự này."
    },
    {
      type: "mcq",
      ref: "init",
      q: "Subclass định nghĩa <code>__init__</code> nhưng quên <code>super().__init__</code>. Hệ quả thường gặp là:",
      options: [
        "Base __init__ vẫn tự chạy.",
        "Object thiếu attribute của base, có thể AttributeError khi gọi method.",
        "Python báo lỗi ngay khi định nghĩa class.",
        "Base __init__ chạy hai lần."
      ],
      answer: 1,
      why: "Python chỉ gọi một __init__ — bản trong MRO. Base chỉ được khởi tạo nếu subclass gọi tường minh."
    },
    {
      type: "mcq",
      ref: "isinstance",
      q: "<code>isinstance(m, Employee)</code> với <code>m = Manager(...)</code> trả gì?",
      options: ["True, vì Manager là subclass của Employee.", "False, vì type(m) là Manager.", "TypeError.", "Chỉ đúng khi Manager không override."],
      answer: 0,
      why: "isinstance tôn trọng kế thừa. <code>type(m) == Employee</code> mới trả False — đó là lý do nên dùng isinstance."
    },
    {
      type: "mcq",
      ref: "isa",
      q: "Vì sao <code>class Stack(list[int])</code> là thiết kế sai?",
      options: [
        "List không hỗ trợ kế thừa.",
        "Stack thừa hưởng các method phá LIFO như insert, sort, gán theo chỉ số.",
        "Stack không cần push/pop.",
        "Kế thừa luôn chậm hơn composition."
      ],
      answer: 1,
      why: "Stack không phải một loại list; nó có một list bên trong. Kế thừa làm lộ interface không phù hợp và cho phép client phá quy tắc."
    },
    {
      type: "mcq",
      ref: "isa",
      q: "Ví dụ Square(Rectangle) vi phạm LSP vì:",
      options: [
        "Square không có method area.",
        "Square thay đổi hành vi set_width để đổi cả hai cạnh, phá giả định của code viết cho Rectangle.",
        "Square không gọi super().__init__.",
        "Rectangle là abstract class."
      ],
      answer: 1,
      why: "LSP là về hành vi. Chữ ký giống nhau nên mypy không báo; nhưng <code>stretch</code> giả định set_width chỉ đổi w, và Square phá giả định đó."
    },
    {
      type: "mcq",
      ref: "mro",
      q: "Cách nào đúng khi muốn subclass thêm dữ liệu cho method bị override?",
      options: [
        "Thêm tham số vào method override.",
        "Thêm dữ liệu qua <code>__init__</code> và giữ nguyên chữ ký method.",
        "Đổi kiểu trả về.",
        "Gọi <code>Employee.pay(self)</code> thay vì super()."
      ],
      answer: 1,
      why: "Code viết cho base gọi method theo chữ ký base. Thêm dữ liệu qua constructor, còn method giữ nguyên tham số để thay thế được."
    },
    {
      type: "mcq",
      ref: "init",
      q: "Trong <code>Manager(Employee)</code>, nếu Employee lưu <code>self.__salary</code>, subclass truy cập thế nào?",
      options: [
        "<code>self.__salary</code> bình thường.",
        "Không truy cập trực tiếp được vì tên đã mangle thành <code>_Employee__salary</code>.",
        "<code>self.salary</code> luôn tồn tại.",
        "<code>Employee.__salary</code>."
      ],
      answer: 1,
      why: "Trong thân Manager, <code>self.__salary</code> được mangle thành <code>_Manager__salary</code>, không trùng attribute thật. Nếu subclass cần dùng, base nên dùng <code>_salary</code>."
    },
    {
      type: "mcq",
      ref: "isa",
      q: "Câu nào đúng nhất về chọn giữa kế thừa và composition?",
      options: [
        "Luôn chọn kế thừa để tái sử dụng code.",
        "Chỉ kế thừa khi quan hệ IS-A thật sự đúng và base được thiết kế để mở rộng; còn lại dùng composition.",
        "Composition không hỗ trợ đa hình.",
        "Kế thừa không tạo coupling."
      ],
      answer: 1,
      why: "Kế thừa là coupling mạnh nhất. Dùng khi substitution đúng; nếu không, HAS-A + delegation linh hoạt và an toàn hơn."
    },
    {
      type: "input",
      ref: "mro",
      q: "In <code>[c.__name__ for c in Engineer.__mro__]</code> (Engineer kế thừa trực tiếp Employee), kết quả là gì?",
      accept: ["['Engineer', 'Employee', 'object']", "Engineer, Employee, object", "[Engineer, Employee, object]"],
      placeholder: "nhập list tên class",
      why: "MRO đi từ class cụ thể đến base gần nhất rồi object. Với đa kế thừa, thứ tự do C3 linearization quyết định, nhưng luôn bắt đầu từ class thật."
    }
  ]
});
