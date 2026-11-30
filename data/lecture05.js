window.OOP_DATA.lectures.push({
  id: "05",
  num: "05",
  short: "Đóng gói & property",
  title: "Đóng gói và property",
  en: "Encapsulation and Properties",
  blurb: "Đóng gói không phải là thêm dấu gạch dưới cho đẹp. Nó là biến invariant thành thứ không thể vi phạm từ bên ngoài, và biến giao diện thành thứ không phải đổi khi cài đặt thay đổi. Python làm việc này bằng quy ước, property và dataclass.",
  goals: [
    "Giải thích invariant và vì sao state công khai phá vỡ nó.",
    "Dùng đúng _name và __name; hiểu name mangling không phải bảo mật.",
    "Chuyển getter/setter sang @property; viết property chỉ đọc, có kiểm tra, và computed.",
    "Áp dụng Tell, Don't Ask để đưa quyết định về đúng object.",
    "Dùng object bất biến, __slots__ và dataclass (field, frozen, __post_init__)."
  ],
  sections: [
    {
      id: "why",
      kind: "theory",
      title: "Vì sao phải đóng gói",
      blocks: [
        { t: "p", html: "Invariant của một tài khoản ngân hàng là <em>số dư không bao giờ âm</em>. Nếu để <code>balance</code> công khai, method <code>withdraw</code> có kiểm tra đến mấy cũng vô nghĩa: chỉ cần một dòng gán từ nơi khác là object rơi vào trạng thái không thể xảy ra." },
        { t: "code", code: "class BankAccount:\n    def __init__(self, owner: str) -> None:\n        self.owner = owner\n        self.balance = 0.0\n\n    def withdraw(self, amount: float) -> None:\n        if amount > self.balance:\n            raise ValueError(\"insufficient funds\")\n        self.balance -= amount\n\nacc = BankAccount(\"An\")\nacc.balance = -500           # không gì chặn được\nprint(acc.balance)           # -500" },
        { t: "p", html: "Mục tiêu của đóng gói: <strong>(1)</strong> bảo vệ invariant, <strong>(2)</strong> giấu chi tiết cài đặt để đổi được mà không phá client, <strong>(3)</strong> cung cấp giao diện nhỏ và rõ. Client chỉ nói object <em>làm gì</em>, không tự thao tác trên state." },
        { t: "p", html: "Cách Python làm: quy ước tên cho quyền truy cập, property cho kiểm soát đọc/ghi, và method cho hành vi. Không có từ khoá <code>private</code>, nhưng có đủ công cụ để viết một black box đúng nghĩa." }
      ]
    },
    {
      id: "levels",
      kind: "theory",
      title: "_name, __name và name mangling",
      blocks: [
        {
          t: "table",
          head: ["Tên", "Ý nghĩa", "Python có chặn?"],
          rows: [
            ["<code>balance</code>", "public — thuộc giao diện", "—"],
            ["<code>_balance</code>", "internal — đừng dùng từ ngoài class", "chỉ quy ước; linter/IDE cảnh báo"],
            ["<code>__balance</code>", "bị đổi thành <code>_ClassName__balance</code>", "không truy cập bằng tên gốc, nhưng tên mangle vẫn dùng được"],
            ["<code>__init__</code>", "dunder — dành cho Python", "—"]
          ]
        },
        { t: "p", html: "<code>_name</code> là lựa chọn mặc định cho attribute nội bộ. Nó nói với người đọc: “có thể đổi mà không báo trước”. <code>from module import *</code> cũng bỏ qua các tên bắt đầu bằng gạch dưới." },
        { t: "code", code: "class BankAccount:\n    def __init__(self, owner: str) -> None:\n        self._owner = owner\n        self._balance = 0.0\n\n    def deposit(self, amount: float) -> None:\n        if amount <= 0:\n            raise ValueError(\"amount must be > 0\")\n        self._balance += amount\n\n    def balance(self) -> float:\n        return self._balance\n\nacc = BankAccount(\"An\")\nacc.deposit(100)\nprint(acc.balance())   # 100.0\nacc._balance = -1      # chạy được, nhưng là hành vi “thô lỗ”" },
        { t: "p", html: "<code>__name</code> bị đổi tên ngay trong thân class. Mục đích thật là tránh xung đột khi subclass có attribute cùng tên, không phải bảo mật. Từ ngoài, tên mangle vẫn truy cập được, và gán <code>a.__pin</code> còn tạo một attribute mới hoàn toàn." },
        { t: "code", code: "class Account:\n    def __init__(self, pin: str) -> None:\n        self.__pin = pin\n\n    def check(self, pin: str) -> bool:\n        return pin == self.__pin\n\na = Account(\"1234\")\nprint(a.check(\"1234\"))       # True\nprint(a.__dict__)            # {'_Account__pin': '1234'}\nprint(a._Account__pin)       # 1234\nprint(a.__pin)               # AttributeError" },
        { t: "sim", id: "mangling" },
        { t: "note", tone: "warn", html: "Đừng dùng <code>__name</code> để giấu dữ liệu nhạy cảm. Nếu cần “chỉ đọc”, dùng property không setter; nếu cần “chỉ class này dùng”, dùng <code>_name</code> và viết tài liệu. Bảo mật thật không nằm ở quy ước tên." }
      ]
    },
    {
      id: "property",
      kind: "theory",
      title: "Từ getter/setter đến @property",
      blocks: [
        { t: "p", html: "Kiểu Java dùng <code>get_gpa()</code>/<code>set_gpa(v)</code>. Nó hoạt động, nhưng lời gọi trở nên nặng nề: <code>s.set_gpa(s.get_gpa() + 1)</code>. Python chọn cách khác: property cho phép client viết như attribute, còn class vẫn chạy code kiểm tra." },
        { t: "code", code: "class Student:\n    def __init__(self, name: str, gpa: float) -> None:\n        self._name = name\n        self.set_gpa(gpa)\n\n    def get_gpa(self) -> float:\n        return self._gpa\n\n    def set_gpa(self, v: float) -> None:\n        if not 0 <= v <= 10:\n            raise ValueError(\"gpa out of range\")\n        self._gpa = v\n\ns = Student(\"An\", 8.5)\ns.set_gpa(s.get_gpa() + 1)\nprint(s.get_gpa())  # 9.5", caption: "Cách getter/setter cổ điển — đúng nhưng không idiomatic trong Python." },
        { t: "code", code: "class BankAccount:\n    def __init__(self, owner: str) -> None:\n        self._owner = owner\n        self._balance = 0.0\n\n    @property\n    def balance(self) -> float:\n        return self._balance\n\n    def deposit(self, amount: float) -> None:\n        self._balance += amount\n\nacc = BankAccount(\"An\")\nacc.deposit(50)\nprint(acc.balance)   # 50.0\nacc.balance = 0      # AttributeError: property has no setter" },
        { t: "p", html: "Không có setter → chỉ đọc từ ngoài. Dữ liệu thật vẫn nằm ở <code>_balance</code>. Client không thể phân biệt property với một attribute thường, nên bạn có thể bắt đầu bằng attribute công khai và thêm property sau mà không phải sửa nơi gọi (cũng có thể thêm <code>@name.deleter</code> nếu muốn kiểm soát hành vi khi <code>del obj.name</code>)." },
        { t: "compare", wrongTitle: "V1: attribute công khai", wrongCode: "class Course:\n    def __init__(self, cap: int) -> None:\n        self.capacity = cap\n\nc = Course(30)\nc.capacity = -5  # không có kiểm tra!", wrongNote: "Client đọc/ghi trực tiếp <code>c.capacity</code>; lúc đầu chưa có validation.", rightTitle: "V2: nâng cấp thành @property", rightCode: "class Course:\n    def __init__(self, cap: int) -> None:\n        self.capacity = cap\n\n    @property\n    def capacity(self) -> int:\n        return self._capacity\n\n    @capacity.setter\n    def capacity(self, v: int) -> None:\n        if v <= 0:\n            raise ValueError(\"capacity > 0\")\n        self._capacity = v", rightNote: "Client vẫn viết <code>c.capacity = 40</code> và <code>print(c.capacity)</code> y hệt như trước." },
        { t: "p", html: "Với setter, mọi phép gán — kể cả trong <code>__init__</code> và <code>s.gpa += 1</code> — đều đi qua kiểm tra. Đây là chỗ để giữ invariant." },
        { t: "code", code: "class Student:\n    def __init__(self, name: str, gpa: float) -> None:\n        self.name = name\n        self.gpa = gpa            # dùng setter\n\n    @property\n    def gpa(self) -> float:\n        return self._gpa\n\n    @gpa.setter\n    def gpa(self, value: float) -> None:\n        if not 0 <= value <= 10:\n            raise ValueError(\"gpa out of range\")\n        self._gpa = value\n\ns = Student(\"An\", 8.5)\ns.gpa += 1\nprint(s.gpa)   # 9.5\ns.gpa = 11     # ValueError" },
        { t: "compare", wrongTitle: "Property tự gọi chính nó", wrongCode: "class Student:\n    @property\n    def gpa(self) -> float:\n        return self.gpa      # recursion!\n\n    @gpa.setter\n    def gpa(self, v: float) -> None:\n        self.gpa = v         # recursion!\n\ns = Student()\ns.gpa = 9   # RecursionError", wrongNote: "Bên trong getter/setter phải dùng tên lưu trữ khác, ví dụ <code>_gpa</code>.", rightTitle: "Lưu dưới _gpa", rightCode: "class Student:\n    @property\n    def gpa(self) -> float:\n        return self._gpa\n\n    @gpa.setter\n    def gpa(self, v: float) -> None:\n        self._gpa = v\n\ns = Student()\ns.gpa = 9\nprint(s.gpa)  # 9", rightNote: "Getter/setter nằm trên class; dữ liệu nằm trên instance dưới tên riêng." },
        { t: "p", html: "Property có thể <strong>tính toán</strong> từ dữ liệu khác. Vì không lưu bản sao, nó luôn nhất quán — nhưng phải rẻ, vì client kỳ vọng đọc attribute là nhanh. Việc nặng hoặc cần tham số nên là method." },
        { t: "code", code: "class Rectangle:\n    def __init__(self, w: float, h: float) -> None:\n        self.width = w\n        self.height = h\n\n    @property\n    def area(self) -> float:\n        return self.width * self.height\n\n    @property\n    def is_square(self) -> bool:\n        return self.width == self.height\n\nr = Rectangle(3, 4)\nprint(r.area)               # 12\nr.width = 4\nprint(r.area, r.is_square)  # 16 True", caption: "Computed property: không có 'area' trong __dict__." },
        { t: "sim", id: "property" },
        { t: "note", tone: "key", html: "Bắt đầu đơn giản: attribute công khai. Khi cần kiểm tra hoặc đổi cách lưu, thêm property — client không phải sửa. Đừng viết getter/setter cho mọi attribute ngay từ đầu; đó là ceremony không mang lại giá trị." }
      ]
    },
    {
      id: "tell",
      kind: "theory",
      title: "Tell, Don't Ask",
      blocks: [
        { t: "p", html: "Nếu client đọc state của object rồi tự quyết định và tự sửa, quy tắc nghiệp vụ bị kéo ra ngoài class. Mỗi client mới lại phải nhớ quy tắc, và invariant có thể bị phá ở bất kỳ bản sao nào." },
        { t: "compare", wrongTitle: "Ask: client tự quyết", wrongCode: "# client code\nif acc.balance >= amount:\n    acc._balance -= amount\n    print(\"paid\")\nelse:\n    print(\"not enough money\")", wrongNote: "Client phải biết field nội bộ, tự kiểm tra và tự sửa. Sai ở bất kỳ nơi nào là sai toàn hệ thống.", rightTitle: "Tell: object quyết", rightCode: "class BankAccount:\n    def withdraw(self, amount: float) -> bool:\n        if amount > self._balance:\n            return False\n        self._balance -= amount\n        return True\n\n# client code\nif acc.withdraw(amount):\n    print(\"paid\")\nelse:\n    print(\"not enough money\")", rightNote: "Quyết định nằm trong object. Client chỉ ra lệnh và xử lý kết quả." },
        { t: "p", html: "Tell, Don't Ask không cấm mọi truy vấn. Đọc một property để hiển thị là bình thường. Vấn đề là <em>dùng dữ liệu đọc được để quyết định thay đổi state</em> — lúc đó hãy chuyển quyết định vào method." }
      ]
    },
    {
      id: "immutable",
      kind: "theory",
      title: "Bất biến, __slots__ và dataclass",
      blocks: [
        { t: "p", html: "Object bất biến không đổi sau khi tạo. Lợi ích: chia sẻ an toàn (không cần defensive copy), hash được (dùng làm key), dễ suy luận và an toàn hơn khi đa luồng. Kiểu dựng sẵn: <code>int</code>, <code>str</code>, <code>tuple</code>, <code>frozenset</code>." },
        { t: "p", html: "Với class tự viết, có ba cách: chỉ dùng property đọc và không có method sửa; lưu collection dưới dạng tuple; hoặc dùng <code>@dataclass(frozen=True)</code>. Thao tác “sửa” trả về object mới." },
        { t: "code", code: "Point = tuple[int, int]\n\nclass Polygon:\n    def __init__(self, points: list[Point]) -> None:\n        self._points = tuple(points)\n\n    @property\n    def points(self) -> tuple[Point, ...]:\n        return self._points          # không cần copy\n\n    def moved(self, dx: int, dy: int) -> \"Polygon\":\n        return Polygon([(x + dx, y + dy) for x, y in self._points])\n\np = Polygon([(0, 0), (1, 0), (0, 1)])\nq = p.moved(1, 1)\nprint(p.points[0], q.points[0])  # (0, 0) (1, 1)\np.points.append((5, 5))          # AttributeError" },
        { t: "p", html: "<code>__slots__</code> khai báo danh sách attribute cố định. Nó chặn việc tạo attribute mới (bắt lỗi chính tả) và giảm bộ nhớ, nhưng làm class kém linh hoạt hơn — dùng khi thật sự cần." },
        { t: "code", code: "class Point:\n    __slots__ = (\"x\", \"y\")\n\n    def __init__(self, x: float, y: float) -> None:\n        self.x = x\n        self.y = y\n\np = Point(1, 2)\np.z = 3   # AttributeError: 'Point' object has no attribute 'z'" },
        { t: "p", html: "<code>@dataclass</code> sinh <code>__init__</code>, <code>__repr__</code>, <code>__eq__</code> từ các annotation. Với collection mutable, dùng <code>field(default_factory=list)</code> — đây là cách đúng để tránh bẫy mutable default. Kiểm tra dữ liệu đặt trong <code>__post_init__</code>." },
        { t: "code", code: "from dataclasses import dataclass, field\n\n@dataclass\nclass Course:\n    code: str\n    students: list[str] = field(default_factory=list)\n    limit: int = 30\n\n    def __post_init__(self) -> None:\n        if self.limit <= 0:\n            raise ValueError(\"limit must be > 0\")\n\n    def enroll(self, name: str) -> bool:\n        if len(self.students) >= self.limit or name in self.students:\n            return False\n        self.students.append(name)\n        return True" },
        { t: "code", code: "from dataclasses import dataclass\n\n@dataclass(frozen=True)\nclass Point:\n    x: float\n    y: float\n\np = Point(1, 2)\nprint(p)          # Point(x=1, y=2)\nprint(hash(p))    # hash được vì frozen\np.x = 3           # FrozenInstanceError" },
        { t: "note", tone: "warn", html: "<code>frozen=True</code> chỉ chặn gán lại attribute, không làm sâu các object bên trong bất biến. Một <code>frozen</code> dataclass chứa <code>list</code> vẫn cho phép sửa nội dung list (như <code>append</code>), và vì <code>list</code> không hash được nên gọi <code>hash(obj)</code> sẽ ném <code>TypeError: unhashable type: 'list'</code>. Muốn thật sự bất biến và hash được, hãy dùng <code>tuple</code>/<code>frozenset</code>." },
        { t: "p", html: "<code>@dataclass(order=True)</code> sinh các phép so sánh (<code>&lt;</code>, <code>&lt;=</code>, <code>&gt;</code>, <code>&gt;=</code>) theo thứ tự field; <code>eq=True</code> là mặc định. Đây là công cụ tốt cho value object nhỏ (Point, Money, Version) — nơi hai object bằng nhau khi mọi field bằng nhau." },
        { t: "code", code: "@dataclass(order=True, frozen=True)\nclass Version:\n    major: int\n    minor: int\n\nprint(Version(1, 10) > Version(1, 2))  # True" }
      ]
    }
  ],
  exercises: [
    {
      id: "account",
      title: "BankAccount chỉ đọc, số dư không âm",
      file: "account.py",
      brief: "Dùng property để biến invariant “balance ≥ 0” thành thứ client không thể phá, và chỉ cho phép thay đổi qua deposit/withdraw.",
      tasks: [
        "<code>BankAccount(owner, balance=0)</code>; owner rỗng hoặc balance &lt; 0 → <code>ValueError</code>.",
        "Lưu <code>_owner</code>, <code>_balance</code>; property <code>owner</code> và <code>balance</code> không có setter.",
        "<code>deposit(amount)</code> và <code>withdraw(amount)</code>; amount ≤ 0 → <code>ValueError(\"amount must be > 0\")</code>.",
        "Rút quá số dư → <code>ValueError(\"insufficient funds\")</code> và số dư không đổi.",
        "<code>__repr__</code> → <code>BankAccount('An', 120)</code>."
      ],
      expected: "120 BankAccount('An', 120)\nValueError: insufficient funds\nValueError: amount must be > 0\nbalance is read-only",
      starter: "class BankAccount:\n    def __init__(self, owner: str, balance: int = 0) -> None:\n        ...\n\n    @property\n    def owner(self) -> str:\n        ...\n\n    @property\n    def balance(self) -> int:\n        ...\n\n    def deposit(self, amount: int) -> None:\n        ...\n\n    def withdraw(self, amount: int) -> None:\n        ...\n\n    def __repr__(self) -> str:\n        ...\n",
      tests: "acc = BankAccount('An', 100)\nacc.deposit(50)\nacc.withdraw(30)\nassert acc.balance == 120, acc.balance\nassert acc.owner == 'An'\nassert repr(acc) == \"BankAccount('An', 120)\", repr(acc)\n\nbefore = acc.balance\nfor amount in [500, -5, 0]:\n    try:\n        acc.withdraw(amount)\n    except ValueError:\n        pass\n    else:\n        raise AssertionError('phai ValueError: ' + str(amount))\n    assert acc.balance == before, 'loi phai khong doi so du'\n\ntry:\n    acc.balance = 1_000_000\nexcept AttributeError:\n    pass\nelse:\n    raise AssertionError('balance phai read-only')\n\nfor clamp in [('', 0), ('A', -1)]:\n    try:\n        BankAccount(*clamp)\n    except ValueError:\n        pass\n    else:\n        raise AssertionError('khoi tao sai phai ValueError')\n\nfresh = BankAccount('Binh')\nfresh.deposit(1)\nassert fresh.balance == 1\n",
      solution: "class BankAccount:\n    def __init__(self, owner: str, balance: int = 0) -> None:\n        if not owner.strip():\n            raise ValueError(\"owner must not be empty\")\n        if balance < 0:\n            raise ValueError(\"balance must be >= 0\")\n        self._owner = owner\n        self._balance = balance\n\n    @property\n    def owner(self) -> str:\n        return self._owner\n\n    @property\n    def balance(self) -> int:\n        return self._balance\n\n    def deposit(self, amount: int) -> None:\n        if amount <= 0:\n            raise ValueError(\"amount must be > 0\")\n        self._balance += amount\n\n    def withdraw(self, amount: int) -> None:\n        if amount <= 0:\n            raise ValueError(\"amount must be > 0\")\n        if amount > self._balance:\n            raise ValueError(\"insufficient funds\")\n        self._balance -= amount\n\n    def __repr__(self) -> str:\n        return f\"BankAccount({self._owner!r}, {self._balance})\"\n",
      hint: "Property chỉ có getter, không có setter. Kiểm tra cả <code>owner.strip()</code> để chặn chuỗi toàn khoảng trắng. <code>repr</code> dùng <code>!r</code> cho owner để có dấu nháy đúng."
    },
    {
      id: "temperature",
      title: "Temperature: validated, computed, read-only",
      file: "temperature.py",
      brief: "Một property có kiểm tra, một property quy đổi có setter, và một property chỉ đọc — bài tập gọn cho toàn bộ cơ chế property.",
      tasks: [
        "<code>Temperature(celsius=0.0)</code>; chỉ lưu <code>_celsius</code>; <code>__init__</code> gán qua setter <code>celsius</code>.",
        "Setter <code>celsius</code>: dưới -273.15 → <code>ValueError(\"below absolute zero\")</code>.",
        "Property <code>fahrenheit</code> (C × 9/5 + 32) có setter quy đổi ngược và dùng lại setter celsius.",
        "Property <code>kelvin</code> chỉ đọc (C + 273.15).",
        "<code>__repr__</code> → <code>Temperature(100.0)</code>."
      ],
      expected: "25.0 77.0\nTemperature(100.0) 373.15\nValueError: below absolute zero\nok 0.0\n['_celsius']",
      starter: "class Temperature:\n    def __init__(self, celsius: float = 0.0) -> None:\n        ...\n\n    @property\n    def celsius(self) -> float:\n        ...\n\n    @celsius.setter\n    def celsius(self, value: float) -> None:\n        ...\n\n    @property\n    def fahrenheit(self) -> float:\n        ...\n\n    @fahrenheit.setter\n    def fahrenheit(self, value: float) -> None:\n        ...\n\n    @property\n    def kelvin(self) -> float:\n        ...\n\n    def __repr__(self) -> str:\n        ...\n",
      tests: "t = Temperature(25)\nassert t.celsius == 25.0\nassert t.fahrenheit == 77.0\n\nt.fahrenheit = 212\nassert t.celsius == 100.0, t.celsius\nassert round(t.kelvin, 2) == 373.15\nassert repr(t) == 'Temperature(100.0)', repr(t)\n\nfor c in [-300, -273.16]:\n    try:\n        t.celsius = c\n    except ValueError as err:\n        assert 'absolute zero' in str(err), str(err)\n    else:\n        raise AssertionError('phai ValueError: ' + str(c))\n\nt.celsius = -273.15\nassert t.kelvin == 0.0\n\nassert sorted(vars(t)) == ['_celsius'], vars(t)\n\ntry:\n    t.kelvin = 100\nexcept AttributeError:\n    pass\nelse:\n    raise AssertionError('kelvin phai read-only')\n\ntry:\n    t.fahrenheit = -500\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('fahrenheit qua thap phai ValueError')\n",
      solution: "class Temperature:\n    def __init__(self, celsius: float = 0.0) -> None:\n        self.celsius = celsius\n\n    @property\n    def celsius(self) -> float:\n        return self._celsius\n\n    @celsius.setter\n    def celsius(self, value: float) -> None:\n        if value < -273.15:\n            raise ValueError(\"below absolute zero\")\n        self._celsius = float(value)\n\n    @property\n    def fahrenheit(self) -> float:\n        return self._celsius * 9 / 5 + 32\n\n    @fahrenheit.setter\n    def fahrenheit(self, value: float) -> None:\n        self.celsius = (value - 32) * 5 / 9\n\n    @property\n    def kelvin(self) -> float:\n        return self._celsius + 273.15\n\n    def __repr__(self) -> str:\n        return f\"Temperature({self._celsius})\"\n",
      hint: "Setter fahrenheit nên gán <code>self.celsius = ...</code> để dùng lại kiểm tra, đừng gán thẳng <code>_celsius</code>. Trong <code>__init__</code> cũng gán qua property để dữ liệu khởi tạo được kiểm tra."
    },
    {
      id: "tell",
      title: "Library theo Tell, Don't Ask",
      file: "library.py",
      brief: "Chuyển quyết định mượn/trả sách vào đúng object: client chỉ gọi <code>lend</code>, không tự đọc rồi sửa <code>available</code>.",
      tasks: [
        "<code>Book(isbn, title)</code> với property chỉ đọc <code>isbn</code>, <code>title</code>, <code>available</code>.",
        "<code>check_out()</code>: nếu đang mượn → <code>ValueError(\"'Clean Code' is already checked out\")</code>; <code>check_in()</code> ngược lại.",
        "<code>Library.add(book)</code>; ISBN trùng → <code>ValueError</code>; sách lưu trong <code>_books: dict[str, Book]</code>.",
        "<code>lend(isbn)</code>, <code>give_back(isbn)</code>, <code>is_available(isbn)</code>; ISBN lạ → <code>KeyError</code>.",
        "Client không được gán <code>available</code> trực tiếp."
      ],
      expected: "False\nValueError: 'Clean Code' is already checked out\nTrue",
      starter: "class Book:\n    def __init__(self, isbn: str, title: str) -> None:\n        ...\n\n    @property\n    def isbn(self) -> str:\n        ...\n\n    @property\n    def title(self) -> str:\n        ...\n\n    @property\n    def available(self) -> bool:\n        ...\n\n    def check_out(self) -> None:\n        ...\n\n    def check_in(self) -> None:\n        ...\n\n\nclass Library:\n    def __init__(self) -> None:\n        self._books: dict[str, Book] = {}\n\n    def add(self, book: Book) -> None:\n        ...\n\n    def lend(self, isbn: str) -> None:\n        ...\n\n    def give_back(self, isbn: str) -> None:\n        ...\n\n    def is_available(self, isbn: str) -> bool:\n        ...\n",
      tests: "lib = Library()\nlib.add(Book('111', 'Clean Code'))\nlib.lend('111')\nassert lib.is_available('111') is False\n\ntry:\n    lib.lend('111')\nexcept ValueError as err:\n    assert \"already checked out\" in str(err), str(err)\nelse:\n    raise AssertionError('muon lan hai phai ValueError')\n\nlib.give_back('111')\nassert lib.is_available('111') is True\n\ntry:\n    lib.give_back('111')\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('tra sach chua muon phai ValueError')\n\ntry:\n    lib.add(Book('111', 'Duplicate'))\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('ISBN trung phai ValueError')\n\ntry:\n    lib.lend('999')\nexcept KeyError:\n    pass\nelse:\n    raise AssertionError('ISBN la phai KeyError')\n\nbook = lib._books['111']\ntry:\n    book.available = False\nexcept AttributeError:\n    pass\nelse:\n    raise AssertionError('available phai read-only')\n",
      solution: "class Book:\n    def __init__(self, isbn: str, title: str) -> None:\n        self._isbn = isbn\n        self._title = title\n        self._available = True\n\n    @property\n    def isbn(self) -> str:\n        return self._isbn\n\n    @property\n    def title(self) -> str:\n        return self._title\n\n    @property\n    def available(self) -> bool:\n        return self._available\n\n    def check_out(self) -> None:\n        if not self._available:\n            raise ValueError(f\"{self._title!r} is already checked out\")\n        self._available = False\n\n    def check_in(self) -> None:\n        if self._available:\n            raise ValueError(f\"{self._title!r} is not checked out\")\n        self._available = True\n\n\nclass Library:\n    def __init__(self) -> None:\n        self._books: dict[str, Book] = {}\n\n    def add(self, book: Book) -> None:\n        if book.isbn in self._books:\n            raise ValueError(f\"duplicate isbn: {book.isbn}\")\n        self._books[book.isbn] = book\n\n    def lend(self, isbn: str) -> None:\n        self._books[isbn].check_out()\n\n    def give_back(self, isbn: str) -> None:\n        self._books[isbn].check_in()\n\n    def is_available(self, isbn: str) -> bool:\n        return self._books[isbn].available\n",
      hint: "<code>{self._title!r}</code> tạo dấu nháy đơn quanh tên sách trong thông điệp lỗi. Library chỉ chuyển lệnh xuống Book — không tự đọc rồi gán <code>_available</code>."
    }
  ],
  quiz: [
    {
      type: "mcq",
      ref: "why",
      q: "Vấn đề cốt lõi của việc để <code>balance</code> công khai là gì?",
      options: [
        "Tốn bộ nhớ hơn.",
        "Mọi code có thể phá invariant mà method không kiểm soát được.",
        "Không thể in object.",
        "Không dùng được trong kế thừa."
      ],
      answer: 1,
      why: "Chỉ cần một phép gán từ ngoài là số dư âm, dù withdraw có kiểm tra. Đóng gói đưa mọi thay đổi state đi qua method/property."
    },
    {
      type: "mcq",
      ref: "levels",
      q: "Trong class <code>Account</code>, <code>self.__pin</code> thực sự được lưu dưới tên nào?",
      options: ["<code>__pin</code>", "<code>_pin</code>", "<code>_Account__pin</code>", "<code>Account.pin</code>"],
      answer: 2,
      why: "Name mangling thêm <code>_ClassName</code> phía trước. Tên mangle vẫn truy cập được — đây không phải bảo mật."
    },
    {
      type: "mcq",
      ref: "property",
      q: "Property <code>balance</code> chỉ có getter. Điều gì xảy ra với <code>acc.balance = 100</code>?",
      options: ["Gán bình thường.", "AttributeError vì property không có setter.", "Gọi getter.", "Tạo attribute mới."],
      answer: 1,
      why: "Property là data descriptor trên class; không có setter thì phép gán bị chặn bằng AttributeError."
    },
    {
      type: "mcq",
      ref: "property",
      q: "Vì sao getter dưới đây gây RecursionError?",
      code: "@property\ndef gpa(self):\n    return self.gpa",
      options: [
        "Thiếu <code>return</code>.",
        "Đọc <code>self.gpa</code> lại gọi chính getter, tạo vòng lặp vô hạn.",
        "Không được dùng property tên gpa.",
        "Thiếu setter."
      ],
      answer: 1,
      why: "Trong getter phải đọc dữ liệu thật, ví dụ <code>self._gpa</code>. Viết <code>self.gpa</code> là gọi lại descriptor."
    },
    {
      type: "mcq",
      ref: "property",
      q: "Computed property <code>Rectangle.area</code> có ưu điểm chính nào?",
      options: [
        "Tính nhanh hơn lưu biến.",
        "Luôn nhất quán vì không có bản sao dữ liệu thứ hai.",
        "Có thể gán giá trị mới.",
        "Tự động lưu vào __dict__."
      ],
      answer: 1,
      why: "Area được tính từ width/height mỗi lần đọc, nên không thể lệch với hai field kia. Nhưng nó phải rẻ."
    },
    {
      type: "mcq",
      ref: "tell",
      q: "Tell, Don't Ask nghĩa là gì?",
      options: [
        "Luôn hỏi object trước khi thay đổi nó.",
        "Đưa quyết định vào method của object thay vì đọc state rồi tự sửa từ client.",
        "Không được đọc property.",
        "Mọi attribute phải private."
      ],
      answer: 1,
      why: "Client ra lệnh (<code>acc.withdraw</code>) và xử lý kết quả; object tự kiểm tra và tự thay đổi state của mình."
    },
    {
      type: "mcq",
      ref: "immutable",
      q: "Cách đúng để dataclass có list riêng cho từng instance là:",
      options: [
        "<code>students: list[str] = []</code>",
        "<code>students: list[str] = field(default_factory=list)</code>",
        "<code>students: list[str] = None</code>",
        "<code>students: list[str] = list()</code>"
      ],
      answer: 1,
      why: "Dataclass cấm dùng list/dict/set trực tiếp làm default (ValueError) vì chúng mutable. <code>default_factory</code> gọi hàm tạo mới mỗi lần."
    },
    {
      type: "mcq",
      ref: "immutable",
      q: "<code>@dataclass(frozen=True)</code> đảm bảo điều gì?",
      options: [
        "Mọi attribute bên trong cũng bất biến sâu.",
        "Không thể gán lại attribute của instance; object hash được.",
        "Không thể kế thừa.",
        "Tự động kiểm tra kiểu lúc chạy."
      ],
      answer: 1,
      why: "Frozen chặn gán attribute và cho hash. Nếu field là list, list vẫn mutable — cần tuple/frozenset nếu muốn bất biến thật."
    },
    {
      type: "mcq",
      ref: "immutable",
      q: "<code>__slots__</code> có tác dụng gì?",
      options: [
        "Cho phép private thật.",
        "Cố định danh sách attribute, chặn tạo attribute mới và giảm bộ nhớ.",
        "Tự sinh __repr__.",
        "Bắt buộc type hint."
      ],
      answer: 1,
      why: "Slots thay <code>__dict__</code> bằng các slot cố định. Nó bắt lỗi chính tả attribute nhưng làm class kém linh hoạt."
    }
  ]
});
