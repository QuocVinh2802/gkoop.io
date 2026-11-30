window.OOP_DATA.lectures.push({
  id: "02",
  num: "02",
  short: "Nhập môn OOP",
  title: "Nhập môn lập trình hướng đối tượng",
  en: "Introduction to OOP",
  blurb: "Từ dict và hàm rời rạc đến class: gói dữ liệu với hành vi, giữ object luôn hợp lệ, và che cài đặt sau một giao diện nhỏ. Đây là nền cho cả bốn trụ cột về sau.",
  goals: [
    "So sánh lập trình thủ tục với hướng đối tượng bằng một ví dụ cụ thể.",
    "Giải thích abstraction, state + behavior + identity của object.",
    "Viết class, __init__, method và hiểu self được truyền thế nào.",
    "Phân biệt interface và implementation; áp dụng black-box principle.",
    "Dùng __str__ / __repr__ đúng mục đích và thiết kế một class từ yêu cầu."
  ],
  sections: [
    {
      id: "procedural",
      kind: "theory",
      title: "Từ thủ tục đến hướng đối tượng",
      blocks: [
        { t: "p", html: "Cách tiếp cận thủ tục gom chương trình thành các bước/hàm; dữ liệu được truyền vào và bị sửa bởi hàm. Với bài toán nhỏ, cách này rất tự nhiên. Vấn đề xuất hiện khi dữ liệu có quy tắc và chương trình lớn dần." },
        { t: "code", code: "def make_student(sid: str, name: str) -> dict:\n    return {\"sid\": sid, \"name\": name, \"scores\": []}\n\ndef add_score(student: dict, score: float) -> None:\n    student[\"scores\"].append(score)\n\ndef average(student: dict) -> float:\n    s = student[\"scores\"]\n    return sum(s) / len(s) if s else 0.0\n\nan = make_student(\"23120001\", \"An\")\nadd_score(an, 8)\nadd_score(an, 9)\nprint(average(an))  # 8.5", caption: "Mỗi hàm đều phải biết layout của dict: key nào, kiểu gì." },
        { t: "p", html: "Không có gì ràng buộc dữ liệu với các hàm xử lý nó. Bất kỳ đoạn code nào cũng có thể thêm key sai, gán sai kiểu, hoặc bỏ qua quy tắc điểm 0..10. Lỗi không nằm ở chỗ gọi hàm — nó nằm ở chỗ dữ liệu bị sửa tùy tiện." },
        { t: "code", code: "an[\"score\"] = [9]     # typo: tạo key mới, không ai báo\nadd_score(an, 15)      # điểm 15 vẫn được chấp nhận\nan[\"scores\"] = \"none\"  # kiểu sai\nprint(average(an))     # TypeError: unsupported operand type(s) for +: 'int' and 'str'", caption: "Ba lỗi, ba thời điểm, không có nơi nào chịu trách nhiệm." },
        { t: "p", html: "Cách hướng đối tượng đặt dữ liệu và hành vi cạnh nhau trong một class. Object tự giữ state và tự kiểm tra quy tắc của mình; nơi gọi chỉ nói <em>“thêm điểm 9 cho An”</em>, không tự sửa cấu trúc bên trong." },
        { t: "code", code: "class Student:\n    '''A student with a list of scores.'''\n\n    def __init__(self, sid: str, name: str) -> None:\n        self.sid = sid\n        self.name = name\n        self.scores: list[float] = []\n\n    def add_score(self, score: float) -> None:\n        if not 0 <= score <= 10:\n            raise ValueError(\"score must be in [0, 10]\")\n        self.scores.append(score)\n\n    def average(self) -> float:\n        if not self.scores:\n            return 0.0\n        return sum(self.scores) / len(self.scores)", caption: "Quy tắc nằm trong add_score — một chỗ duy nhất." },
        { t: "code", code: "an = Student(\"23120001\", \"An\")\nan.add_score(8)\nan.add_score(9)\nprint(an.name, an.average())  # An 8.5\n\nbinh = Student(\"23120002\", \"Binh\")\nprint(binh.average())   # 0.0\nan.add_score(15)        # ValueError" },
        { t: "compare", wrongTitle: "Dict không bảo vệ quy tắc", wrongCode: "an[\"score\"] = [9]   # typo: key mới\nadd_score(an, 15)    # 15 vẫn lọt\nan[\"scores\"] = None  # sai kiểu\nprint(average(an))   # TypeError", wrongNote: "Không có chỗ nào chịu trách nhiệm cho tính hợp lệ của bản ghi.", rightTitle: "Class giữ luật ở một chỗ", rightCode: "an = Student(\"01\", \"An\")\nan.add_score(8)\ntry:\n    an.add_score(15)\nexcept ValueError as err:\n    print(err)  # score must be in [0, 10]\nprint(an.average())  # 8.0", rightNote: "Lỗi chính tả và dữ liệu sai bị chặn ngay tại biên của object." },
        {
          t: "table",
          head: ["", "Thủ tục", "Hướng đối tượng"],
          rows: [
            ["Khối xây dựng", "hàm", "object (class)"],
            ["Ai sửa dữ liệu?", "bất kỳ hàm nào", "method của chính object"],
            ["Kiểm tra quy tắc", "rải rác nơi gọi", "một chỗ trong class"],
            ["Tái sử dụng", "phụ thuộc layout dict", "qua class, composition, kế thừa"],
            ["Phù hợp", "script nhỏ, pipeline", "chương trình lớn, nhiều khái niệm"]
          ],
          caption: "Không phải “tốt vs xấu”: chọn theo độ phức tạp và vòng đời của chương trình."
        }
      ]
    },
    {
      id: "abstraction",
      kind: "theory",
      title: "Trừu tượng hoá và object = state + behavior",
      blocks: [
        { t: "p", html: "<strong>Abstraction</strong> là giữ lại chi tiết có ý nghĩa cho bài toán và bỏ qua phần còn lại. Một sinh viên ngoài đời có tên, ngày sinh, quê quán, sở thích, bạn bè… nhưng hệ thống quản lý điểm chỉ cần mã số, tên và điểm. Cùng một thực thể, hai hệ thống, hai abstraction khác nhau." },
        { t: "p", html: "Trong code, object gồm ba phần: <strong>state</strong> (giá trị các attribute tại một thời điểm), <strong>behavior</strong> (method, có thể đọc hoặc thay đổi state), và <strong>identity</strong> (hai object có state giống hệt nhau vẫn là hai object khác nhau)." },
        { t: "code", lang: "text", code: "acc : BankAccount\n    owner = \"An\"          # state\n    number = \"001\"\n    balance = 500\n\ndeposit(amount)          # behavior\nwithdraw(amount)\nbalance()", caption: "Cấu trúc khái niệm của một object BankAccount: dữ liệu đi kèm các thao tác." },
        { t: "code", code: "# identity: hai object cùng state vẫn khác nhau\na = [1, 2]\nb = [1, 2]\nprint(a == b, a is b)  # True False" },
        { t: "p", html: "Bạn đã dùng object từ lâu: mọi giá trị trong Python đều là object có method. <code>\"an\".title()</code> yêu cầu string tạo bản viết hoa; <code>names.append(...)</code> yêu cầu list tự thay đổi. Học OOP là học cách viết những class như vậy." },
        { t: "code", code: "name = \"nguyen van an\"\nprint(name.title())    # Nguyen Van An\nprint(name.count(\"n\")) # 4\n\nnames = [\"An\", \"Binh\"]\nnames.append(\"Chi\")\nprint(names)           # ['An', 'Binh', 'Chi']\nprint(type(name), type(names))\n# <class 'str'> <class 'list'>" },
        { t: "note", tone: "key", html: "Một câu để kiểm tra abstraction: <em>“Hệ thống này cần biết gì về đối tượng để giải quyết bài toán?”</em>. Nếu câu trả lời không dùng tới một thuộc tính, đừng đưa nó vào class." }
      ]
    },
    {
      id: "self",
      kind: "theory",
      title: "Class, object và self",
      blocks: [
        { t: "p", html: "Class là bản thiết kế (kiểu dữ liệu); object là một instance cụ thể có state riêng. Tất cả object của cùng class chia sẻ method, nhưng không chia sẻ attribute instance." },
        { t: "code", code: "an = Student(\"23120001\", \"An\")\nbinh = Student(\"23120002\", \"Binh\")\nan.add_score(9)\n\nprint(an.scores, binh.scores)  # [9] []\nprint(an is binh)              # False\nprint(type(an).__name__)       # Student\nprint(isinstance(binh, Student))  # True\nprint(isinstance(\"An\", Student))  # False" },
        { t: "p", html: "<code>an.add_score(8)</code> thực chất là <code>Student.add_score(an, 8)</code>. <code>self</code> chỉ là tên quy ước cho tham số đầu tiên — object đứng trước dấu chấm. Quên <code>self</code> trong định nghĩa dẫn tới <code>TypeError</code> ngay khi gọi." },
        { t: "sim", id: "self" },
        { t: "p", html: "Thuộc tính được tạo bằng cách gán vào <code>self.&lt;tên&gt;</code> trong <code>__init__</code>. Gán một tên mới ở bất kỳ đâu chỉ tạo attribute trên <strong>object đó</strong>; đây là nguồn bug rất khó thấy vì Python không báo lỗi chính tả." },
        { t: "code", code: "an = Student(\"01\", \"An\")\nbinh = Student(\"02\", \"Binh\")\n\nan.name = \"Anh\"     # sửa state\nan.gpa = 9.0        # TẠO attribute mới, chỉ trên an\n\nprint(hasattr(binh, \"gpa\"))  # False\nprint(vars(an))\n# {'sid': '01', 'name': 'Anh', 'scores': [], 'gpa': 9.0}" },
        { t: "note", tone: "warn", html: "Quy tắc: tạo <strong>mọi</strong> attribute trong <code>__init__</code>. Nếu một attribute chỉ xuất hiện trong một nhánh method, object có thể rơi vào trạng thái nửa vời và gây <code>AttributeError</code> ở nơi khác." },
        {
          t: "table",
          head: ["Khái niệm", "Ý nghĩa", "Kiểm tra trong code"],
          rows: [
            ["Class", "bản thiết kế / kiểu", "<code>type(obj)</code>, <code>type(obj).__name__</code>"],
            ["Object", "instance có state riêng", "<code>obj is other</code>, <code>id(obj)</code>"],
            ["Instance attribute", "thuộc một object", "<code>vars(obj)</code>, <code>obj.__dict__</code>"],
            ["Method", "hàm gắn với class, nhận self", "<code>Student.add_score</code>"]
          ]
        }
      ]
    },
    {
      id: "collab",
      kind: "theory",
      title: "Object làm việc với nhau và black-box",
      blocks: [
        { t: "p", html: "Object gửi “thông điệp” cho nhau bằng cách gọi method. Một <code>Course</code> giữ danh sách <code>Student</code>; khi cần tìm người giỏi nhất, nó hỏi từng student qua <code>average()</code> thay vì tự đọc <code>scores</code>." },
        { t: "code", code: "class Course:\n    def __init__(self, code: str, limit: int) -> None:\n        self.code = code\n        self.limit = limit\n        self.students: list[Student] = []\n\n    def enroll(self, s: Student) -> bool:\n        if len(self.students) >= self.limit:\n            return False\n        self.students.append(s)\n        return True\n\n    def best(self) -> Student:\n        return max(self.students, key=lambda s: s.average())\n\noop = Course(\"CSC10003\", limit=2)\nan, binh = Student(\"01\", \"An\"), Student(\"02\", \"Binh\")\nan.add_score(9)\nbinh.add_score(7)\nprint(oop.enroll(an), oop.enroll(binh))  # True True\nprint(oop.enroll(Student(\"03\", \"Chi\")))  # False: full\nprint(oop.best().name)                    # An" },
        { t: "p", html: "<strong>Black-box principle:</strong> nơi dùng object chỉ cần biết nó <em>làm được gì</em> (interface), không cần biết <em>làm thế nào</em> (implementation). Nhờ vậy bạn có thể đổi cách lưu dữ liệu mà không sửa client." },
        { t: "code", code: "# Version 1: giữ toàn bộ điểm\nclass Student:\n    def __init__(self, name: str) -> None:\n        self.name = name\n        self._scores: list[float] = []\n\n    def add_score(self, score: float) -> None:\n        self._scores.append(score)\n\n    def average(self) -> float:\n        if not self._scores:\n            return 0.0\n        return sum(self._scores) / len(self._scores)", caption: "Cùng interface add_score() / average(), client không cần đổi." },
        { t: "code", code: "# Version 2: chỉ giữ tổng và số lượng\nclass Student:\n    def __init__(self, name: str) -> None:\n        self.name = name\n        self._total = 0.0\n        self._count = 0\n\n    def add_score(self, score: float) -> None:\n        self._total += score\n        self._count += 1\n\n    def average(self) -> float:\n        if self._count == 0:\n            return 0.0\n        return self._total / self._count", caption: "Client viết an.add_score(9) vẫn chạy y nguyên." },
        { t: "p", html: "Python không có từ khoá <code>private</code>. Một tên bắt đầu bằng <code>_</code> là quy ước “nội bộ — đừng dùng từ ngoài”. Python không chặn, nhưng linter/IDE cảnh báo, và người đọc biết nó có thể đổi mà không báo trước. Giao diện công khai là các tên không có gạch dưới." },
        { t: "code", code: "class BankAccount:\n    def __init__(self, owner: str) -> None:\n        self.owner = owner        # public\n        self._balance = 0         # internal\n\n    def deposit(self, amount: int) -> None:\n        if amount <= 0:\n            raise ValueError(\"invalid amount\")\n        self._balance += amount\n\n    def balance(self) -> int:\n        return self._balance\n\nacc = BankAccount(\"An\")\nacc.deposit(100)\nprint(acc.balance())  # 100\nacc._balance = -5     # chạy được, nhưng vi phạm quy ước" },
        { t: "note", tone: "info", html: "Một interface tốt thường nhỏ: vài method đủ để giải quyết nhu cầu của client. Càng ít method công khai, càng ít thứ phải giữ tương thích khi cài đặt thay đổi." }
      ]
    },
    {
      id: "text",
      kind: "example",
      title: "__str__ và __repr__: hai loại văn bản",
      blocks: [
        { t: "p", html: "Mặc định, <code>print(obj)</code> cho ra <code>&lt;__main__.Fraction object at 0x...&gt;</code> — không giúp gì. Python gọi <code>__str__</code> cho người dùng và <code>__repr__</code> cho lập trình viên. Container và REPL dùng <code>repr</code> cho từng phần tử." },
        {
          t: "table",
          head: ["", "__str__", "__repr__"],
          rows: [
            ["Dành cho", "người dùng cuối", "lập trình viên / debug"],
            ["Yêu cầu", "dễ đọc", "không mơ hồ, lý tưởng là code chạy lại được"],
            ["Được gọi bởi", "<code>print</code>, <code>str()</code>, f-string", "<code>repr()</code>, REPL, list/dict"],
            ["Fallback", "dùng <code>__repr__</code> nếu thiếu", "mặc định của object"]
          ]
        },
        { t: "code", code: "class Fraction:\n    def __init__(self, num: int, den: int) -> None:\n        self.num = num\n        self.den = den\n\n    def __str__(self) -> str:\n        return f\"{self.num}/{self.den}\"\n\n    def __repr__(self) -> str:\n        return f\"Fraction({self.num}, {self.den})\"\n\nf = Fraction(1, 2)\nprint(f)           # 1/2\nprint(f\"f = {f}\")  # f = 1/2\nprint([f])         # [Fraction(1, 2)]\nprint(repr(f))     # Fraction(1, 2)" },
        { t: "note", tone: "key", html: "Luôn viết <code>__repr__</code>; thêm <code>__str__</code> khi có một dạng thân thiện hơn. Một <code>__repr__</code> tốt giúp log, traceback và debugger dễ đọc hơn rất nhiều." }
      ]
    },
    {
      id: "design",
      kind: "example",
      title: "Thiết kế BankAccount từ yêu cầu",
      blocks: [
        { t: "p", html: "Đọc yêu cầu, tìm danh từ (ứng viên class/attribute) và động từ (ứng viên method). Sau đó biến quy tắc thành invariant và quyết định lỗi được báo bằng cách nào." },
        {
          t: "table",
          head: ["Yêu cầu", "Danh từ / động từ", "Quyết định thiết kế"],
          rows: [
            ["Tài khoản có số, chủ và số dư", "account, number, owner, balance", "class BankAccount; <code>_balance</code>"],
            ["Khách gửi và rút tiền", "deposit, withdraw", "method; kiểm tra trong method"],
            ["Số dư không bao giờ âm", "invariant", "raise hoặc trả False tùy tình huống"],
            ["Số tiền phải dương", "rule", "<code>ValueError</code>"],
            ["Mỗi tài khoản có lịch sử giao dịch", "history", "attribute <code>_history: list[str]</code>"]
          ]
        },
        { t: "code", code: "class BankAccount:\n    '''Balance is never negative.'''\n\n    def __init__(self, number: str, owner: str) -> None:\n        self.number = number\n        self.owner = owner\n        self._balance = 0\n        self._history: list[str] = []\n\n    def deposit(self, amount: int) -> None:\n        if amount <= 0:\n            raise ValueError(\"invalid amount\")\n        self._balance += amount\n        self._history.append(f\"+{amount}\")\n\n    def withdraw(self, amount: int) -> bool:\n        if amount <= 0:\n            raise ValueError(\"invalid amount\")\n        if amount > self._balance:\n            return False\n        self._balance -= amount\n        self._history.append(f\"-{amount}\")\n        return True\n\n    def balance(self) -> int:\n        return self._balance\n\n    def history(self) -> list[str]:\n        return list(self._history)\n\n    def __str__(self) -> str:\n        return f\"{self.owner}: {self._balance}\"" },
        { t: "code", code: "acc = BankAccount(\"001\", \"An\")\nacc.deposit(500)\nprint(acc.withdraw(200))   # True\nprint(acc.withdraw(1000))  # False\nprint(acc.balance())       # 300\nprint(acc.history())       # ['+500', '-200']\nprint(acc)                 # An: 300\nacc.deposit(-5)            # ValueError" },
        { t: "p", html: "Hai quyết định quan trọng: <code>withdraw</code> trả <code>False</code> khi thiếu tiền (không phải lỗi lập trình, chỉ là kết quả nghiệp vụ), nhưng ném <code>ValueError</code> khi số tiền không hợp lệ (lỗi đầu vào). <code>history()</code> trả bản copy để client không sửa được state nội bộ." },
        { t: "note", tone: "key", html: "Invariant là điều kiện đúng ở <strong>mọi thời điểm quan sát được</strong>, không chỉ lúc khởi tạo. Mỗi method công khai phải giữ nó: hoàn thành thay đổi, hoặc từ chối và không đổi gì." }
      ]
    },
    {
      id: "pillars",
      kind: "insight",
      title: "Bốn trụ cột, nhìn từ chương này",
      blocks: [
        {
          t: "table",
          head: ["Trụ cột", "Ý nghĩa ngắn", "Chương"],
          rows: [
            ["Encapsulation", "Gói dữ liệu với method, kiểm soát cách state thay đổi, giấu cài đặt.", "05"],
            ["Abstraction", "Chỉ mô hình hoá chi tiết có ý nghĩa; giao diện nhỏ, rõ.", "02, 03"],
            ["Inheritance", "Xây class mới từ class cũ theo quan hệ IS-A.", "07"],
            ["Polymorphism", "Cùng một lời gọi, hành vi khác nhau tùy object thật.", "07, 08"]
          ]
        },
        { t: "p", html: "Chương này mới dựng nền: object, class, self, interface. Ba trụ cột còn lại sẽ được định nghĩa chính xác khi đã có class để nói về." }
      ]
    }
  ],
  exercises: [
    {
      id: "student",
      title: "Class Student với điểm và xếp loại",
      file: "student.py",
      brief: "Viết class <code>Student</code> giữ ba đầu điểm, kiểm tra dữ liệu ngay khi khởi tạo và tự mô tả mình bằng <code>__str__</code>.",
      tasks: [
        "<code>Student(name, math, physics, chemistry)</code>; tên rỗng → <code>ValueError</code>; điểm ngoài 0..10 → <code>ValueError(f\"invalid score: {score}\")</code>.",
        "<code>average()</code> trả trung bình ba điểm, làm tròn 2 chữ số.",
        "<code>rank()</code>: <code>\"Excellent\"</code> nếu trung bình ≥ 8.5, <code>\"Good\"</code> nếu ≥ 7, <code>\"Average\"</code> nếu ≥ 5, còn lại <code>\"Weak\"</code>.",
        "<code>__str__</code> → <code>\"An: 8.67 (Excellent)\"</code>, luôn 2 chữ số thập phân.",
        "Có docstring cho class và mọi method."
      ],
      expected: "An: 8.67 (Excellent)\nBinh: 7.17 (Good)\nChi: 5.17 (Average)\nDung: 4.00 (Weak)\nError: invalid score: 11",
      starter: "class Student:\n    '''A student with three subject scores.'''\n\n    def __init__(self, name: str, math: float,\n                 physics: float, chemistry: float) -> None:\n        ...\n\n    def average(self) -> float:\n        ...\n\n    def rank(self) -> str:\n        ...\n\n    def __str__(self) -> str:\n        ...\n",
      tests: "students = [\n    Student('An', 9, 8.5, 8.5),\n    Student('Binh', 7, 6.5, 8),\n    Student('Chi', 5, 4, 6.5),\n    Student('Dung', 3, 5, 4),\n]\nassert str(students[0]) == 'An: 8.67 (Excellent)', str(students[0])\nassert str(students[1]) == 'Binh: 7.17 (Good)', str(students[1])\nassert str(students[2]) == 'Chi: 5.17 (Average)', str(students[2])\nassert str(students[3]) == 'Dung: 4.00 (Weak)', str(students[3])\n\nassert Student('Top', 8.5, 8.5, 8.5).rank() == 'Excellent'\nassert Student('Mid', 7, 7, 7).rank() == 'Good'\nassert Student('Low', 5, 5, 5).rank() == 'Average'\nassert Student('Under', 4.99, 4.99, 4.99).rank() == 'Weak'\n\ntry:\n    Student('', 8, 8, 8)\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('ten rong phai ValueError')\n\nfor bad, msg in [(('Em', 11, 8, 8), 'invalid score: 11'), (('Em', 8, -1, 8), 'invalid score: -1')]:\n    try:\n        Student(*bad)\n    except ValueError as err:\n        assert msg in str(err), str(err)\n    else:\n        raise AssertionError('du lieu sai phai ValueError: ' + repr(bad))\n",
      solution: "class Student:\n    '''A student with three subject scores.'''\n\n    def __init__(self, name: str, math: float,\n                 physics: float, chemistry: float) -> None:\n        '''Create a student and validate every score.'''\n        if not name.strip():\n            raise ValueError(\"empty name\")\n        for score in (math, physics, chemistry):\n            if not 0 <= score <= 10:\n                raise ValueError(f\"invalid score: {score}\")\n        self.name = name\n        self.math = math\n        self.physics = physics\n        self.chemistry = chemistry\n\n    def average(self) -> float:\n        '''Return the mean of the three scores, rounded to 2 decimals.'''\n        return round((self.math + self.physics + self.chemistry) / 3, 2)\n\n    def rank(self) -> str:\n        '''Return the rank based on the rounded average.'''\n        avg = self.average()\n        if avg >= 8.5:\n            return \"Excellent\"\n        if avg >= 7:\n            return \"Good\"\n        if avg >= 5:\n            return \"Average\"\n        return \"Weak\"\n\n    def __str__(self) -> str:\n        '''Return a readable one-line description.'''\n        return f\"{self.name}: {self.average():.2f} ({self.rank()})\"\n",
      hint: "Tính trung bình một lần trong <code>average()</code>; trong <code>rank()</code> gọi lại <code>self.average()</code> để hai nơi không lệch nhau. Kiểm tra mọi score trước khi gán để object không bao giờ ở trạng thái không hợp lệ."
    },
    {
      id: "transfer",
      title: "BankAccount.transfer",
      file: "bank.py",
      brief: "Thêm chuyển khoản vào class BankAccount. Đây là bài tập về tái sử dụng method và giữ invariant cho <em>hai</em> object cùng lúc.",
      tasks: [
        "Giữ nguyên <code>deposit</code>, <code>withdraw</code>, <code>balance</code>, <code>history</code> có sẵn.",
        "<code>transfer(to, amount) -> bool</code>: dùng lại <code>withdraw</code>/<code>deposit</code>.",
        "Số tiền không hợp lệ → <code>ValueError</code>; không đủ tiền → trả <code>False</code> và <strong>không</strong> thay đổi gì.",
        "Chuyển cho chính mình → <code>ValueError(\"cannot transfer to the same account\")</code>.",
        "Lịch sử: người gửi <code>\"-200 to 002\"</code>, người nhận <code>\"+200 from 001\"</code>.",
        "Docstring nêu rõ invariant: cả hai số dư ≥ 0 và tổng không đổi."
      ],
      expected: "True False\nAn: 300 | Binh: 200\n['+500', '-200 to 002'] ['+200 from 001']\nError: cannot transfer to the same account",
      starter: "class BankAccount:\n    '''Balance is never negative.'''\n\n    def __init__(self, number: str, owner: str) -> None:\n        self.number = number\n        self.owner = owner\n        self._balance = 0\n        self._history: list[str] = []\n\n    def deposit(self, amount: int) -> None:\n        if amount <= 0:\n            raise ValueError(\"invalid amount\")\n        self._balance += amount\n        self._history.append(f\"+{amount}\")\n\n    def withdraw(self, amount: int) -> bool:\n        if amount <= 0:\n            raise ValueError(\"invalid amount\")\n        if amount > self._balance:\n            return False\n        self._balance -= amount\n        self._history.append(f\"-{amount}\")\n        return True\n\n    def balance(self) -> int:\n        return self._balance\n\n    def history(self) -> list[str]:\n        return list(self._history)\n\n    def transfer(self, to: \"BankAccount\", amount: int) -> bool:\n        ...\n\n    def __str__(self) -> str:\n        return f\"{self.owner}: {self._balance}\"\n",
      tests: "an = BankAccount('001', 'An')\nbinh = BankAccount('002', 'Binh')\nan.deposit(500)\n\nassert an.transfer(binh, 200) is True\nassert an.transfer(binh, 900) is False\nassert an.balance() == 300, an.balance()\nassert binh.balance() == 200, binh.balance()\nassert an.history() == ['+500', '-200 to 002'], an.history()\nassert binh.history() == ['+200 from 001'], binh.history()\n\ntry:\n    an.transfer(an, 10)\nexcept ValueError as err:\n    assert 'same account' in str(err), str(err)\nelse:\n    raise AssertionError('chuyen cho chinh minh phai ValueError')\n\nbefore_a, before_b = an.balance(), binh.balance()\ntry:\n    an.transfer(binh, -5)\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('amount am phai ValueError')\nassert an.balance() == before_a and binh.balance() == before_b, 'that bai phai khong doi so du'\n\nassert an.transfer(binh, 300) is True\nassert an.balance() == 0 and binh.balance() == 500\nassert an.transfer(binh, 1) is False\nassert an.balance() == 0\n",
      solution: "class BankAccount:\n    '''Balance is never negative.'''\n\n    def __init__(self, number: str, owner: str) -> None:\n        self.number = number\n        self.owner = owner\n        self._balance = 0\n        self._history: list[str] = []\n\n    def deposit(self, amount: int) -> None:\n        if amount <= 0:\n            raise ValueError(\"invalid amount\")\n        self._balance += amount\n        self._history.append(f\"+{amount}\")\n\n    def withdraw(self, amount: int) -> bool:\n        if amount <= 0:\n            raise ValueError(\"invalid amount\")\n        if amount > self._balance:\n            return False\n        self._balance -= amount\n        self._history.append(f\"-{amount}\")\n        return True\n\n    def balance(self) -> int:\n        return self._balance\n\n    def history(self) -> list[str]:\n        return list(self._history)\n\n    def transfer(self, to: \"BankAccount\", amount: int) -> bool:\n        '''Move money between accounts; both balances stay >= 0 and total is unchanged.'''\n        if to is self:\n            raise ValueError(\"cannot transfer to the same account\")\n        if amount <= 0:\n            raise ValueError(\"invalid amount\")\n        if not self.withdraw(amount):\n            return False\n        to.deposit(amount)\n        self._history[-1] = f\"-{amount} to {to.number}\"\n        to._history[-1] = f\"+{amount} from {self.number}\"\n        return True\n\n    def __str__(self) -> str:\n        return f\"{self.owner}: {self._balance}\"\n",
      hint: "Kiểm tra <code>to is self</code> và <code>amount &lt;= 0</code> trước. Nếu <code>withdraw</code> trả False thì dừng ngay — đừng deposit trước rồi mới rút. Ghi đè dòng lịch sử vừa thêm để có nội dung chuyển khoản."
    },
    {
      id: "hotel",
      title: "Hệ thống đặt phòng khách sạn (package hotel/)",
      file: "hotel/ (nhiều file)",
      manual: true,
      brief: "Thiết kế package nhiều module hoàn chỉnh để nối tiếp sang bài tập vẽ UML ở chương 03. Không chấm tự động trên trình duyệt — hãy làm trên máy và kiểm tra bằng <code>ruff check .</code> và <code>mypy --strict .</code>.",
      tasks: [
        "Tạo package <code>hotel/</code> gồm <code>guest.py</code>, <code>room.py</code>, <code>payment.py</code>, <code>reservation.py</code>, <code>hotel.py</code> (mỗi file một class) và <code>__init__.py</code> re-export 5 class đó.",
        "Dùng import tuyệt đối (<code>from hotel.room import Room</code>) và giữ đồ thị import không vòng: <code>guest</code>/<code>room</code>/<code>payment</code> không import module khác trong <code>hotel</code>; <code>reservation</code> import 3 file đó; <code>hotel.py</code> import cả 4.",
        "<code>Reservation</code> có <code>nights()</code>, <code>total_price()</code>, <code>pay(method) -&gt; Payment</code>, <code>is_paid()</code>, <code>__str__()</code>.",
        "<code>Hotel</code> có <code>add_room</code>, <code>available_rooms</code>, <code>book(guest, room, check_in, check_out)</code>, <code>reservations_of(guest)</code>, <code>payments()</code>.",
        "<code>ValueError</code> khi: <code>check_out &lt;= check_in</code>, phòng trùng lịch đặt, thanh toán 2 lần, hoặc <code>method</code> không nằm trong <code>(\"cash\", \"card\", \"transfer\")</code>."
      ],
      expected: "2 1000000\nRejected: room 101 is not available\n#1 room 101 2026-12-01..2026-12-03 paid",
      checklist: [
        "<code>python -c \"import main\"</code> không in ra gì (không có side effect khi import).",
        "Không có vòng import giữa 5 module trong <code>hotel/</code>.",
        "<code>Reservation</code> chặn <code>check_out &lt;= check_in</code> và thanh toán trùng.",
        "<code>Hotel.book</code> từ chối khoảng ngày giao nhau cho cùng một phòng.",
        "<code>ruff check .</code> và <code>mypy --strict .</code> chạy sạch không lỗi."
      ],
      hint: "Hai khoảng ngày <code>[a1, a2)</code> và <code>[b1, b2)</code> giao nhau khi <code>a1 &lt; b2 and b1 &lt; a2</code> (trả phòng ngày 3 và nhận phòng ngày 3 không trùng). Đặt một file <code>main.py</code> bên ngoài package để thử luồng đặt phòng và in kết quả."
    }
  ],
  quiz: [
    {
      type: "mcq",
      ref: "procedural",
      q: "Vấn đề nào là hệ quả trực tiếp của việc dùng dict làm bản ghi trong code thủ tục?",
      options: [
        "Không thể lưu điểm số.",
        "Một lỗi chính tả key tạo key mới mà không báo lỗi.",
        "Không thể viết hàm tính trung bình.",
        "Dict luôn chậm hơn class."
      ],
      answer: 1,
      why: "Dict không có schema: <code>an[\"score\"]</code> chỉ đơn giản thêm key mới. Class chặn lỗi này bằng cách gán vào attribute đã khai báo và kiểm tra trong method."
    },
    {
      type: "mcq",
      ref: "abstraction",
      q: "Một object trong OOP gồm những gì?",
      options: [
        "Chỉ dữ liệu.",
        "Chỉ method.",
        "State + behavior + identity.",
        "Class + module."
      ],
      answer: 2,
      why: "Object có state (giá trị attribute), behavior (method), và identity (phân biệt hai object dù state giống nhau)."
    },
    {
      type: "mcq",
      ref: "self",
      q: "Đoạn code sau in gì?",
      code: "an = Student(\"01\", \"An\")\nbinh = Student(\"02\", \"Binh\")\nan.scores.append(9)\nprint(an.scores, binh.scores)",
      options: ["[9] [9]", "[9] []", "[] [9]", "AttributeError"],
      answer: 1,
      why: "<code>self.scores = []</code> trong <code>__init__</code> tạo list riêng cho từng instance. Chỉ list của <code>an</code> thay đổi."
    },
    {
      type: "mcq",
      ref: "self",
      q: "<code>an.add_score(8)</code> tương đương với lời gọi nào?",
      options: ["<code>Student.add_score(8)</code>", "<code>Student.add_score(an, 8)</code>", "<code>add_score(an, 8)</code>", "<code>an.add_score(self, 8)</code>"],
      answer: 1,
      why: "Tên trước dấu chấm trở thành tham số đầu tiên (self). Vì vậy gọi qua class phải truyền object tường minh."
    },
    {
      type: "mcq",
      ref: "self",
      q: "Chuyện gì xảy ra khi định nghĩa <code>def increment(): ...</code> trong class và gọi <code>Counter().increment()</code>?",
      options: [
        "Chạy bình thường.",
        "TypeError vì Python truyền object vào tham số đầu tiên nhưng hàm không nhận tham số.",
        "AttributeError vì thiếu self.",
        "Hàm tự nhận self ngầm."
      ],
      answer: 1,
      why: "Lời gọi qua instance luôn truyền object. Nếu chữ ký không có tham số nào, Python báo <code>takes 0 positional arguments but 1 was given</code>."
    },
    {
      type: "mcq",
      ref: "self",
      q: "Sau <code>an.gpa = 9.0</code>, câu nào đúng?",
      options: [
        "Mọi Student đều có gpa = 9.0.",
        "Chỉ <code>an</code> có attribute gpa; <code>binh</code> không có.",
        "Python báo lỗi vì gpa không khai báo trong __init__.",
        "gpa trở thành class attribute."
      ],
      answer: 1,
      why: "Gán qua instance tạo attribute trên chính instance đó. Đây là lý do phải tạo mọi attribute trong <code>__init__</code> để tránh trạng thái thiếu."
    },
    {
      type: "mcq",
      ref: "collab",
      q: "Lợi ích chính của black-box principle là gì?",
      options: [
        "Chương trình chạy nhanh hơn.",
        "Client chỉ phụ thuộc interface, nên implementation có thể đổi mà không sửa client.",
        "Python tự kiểm tra kiểu dữ liệu.",
        "Mọi attribute trở thành private."
      ],
      answer: 1,
      why: "Hai phiên bản Student ở trên giữ nguyên <code>add_score()</code>/<code>average()</code>. Client không biết và không cần biết dữ liệu được lưu bằng list điểm hay tổng + count."
    },
    {
      type: "mcq",
      ref: "text",
      q: "Với <code>Fraction</code> có <code>__str__</code> trả <code>\"1/2\"</code> và <code>__repr__</code> trả <code>\"Fraction(1, 2)\"</code>, <code>print([f])</code> in ra gì?",
      options: ["[1/2]", "[Fraction(1, 2)]", "[<Fraction object>]", "1/2"],
      answer: 1,
      why: "Container như list, dict dùng <code>__repr__</code> cho từng phần tử. <code>print(f)</code>, <code>str(f)</code> và <code>f\"{f}\"</code> mới dùng <code>__str__</code>."
    }
  ]
});
