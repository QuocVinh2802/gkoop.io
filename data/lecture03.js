window.OOP_DATA.lectures.push({
  id: "03",
  num: "03",
  short: "UML & quan hệ",
  title: "UML và quan hệ giữa các lớp",
  en: "UML and Class Relationships",
  blurb: "Biểu đồ lớp là ngôn ngữ chung để nói về thiết kế trước khi viết code. Chương này tập trung vào thứ dễ sai nhất: phân biệt association, aggregation, composition và dependency — cùng multiplicity ở hai đầu.",
  goals: [
    "Đọc và vẽ class box: tên, attribute, operation, visibility.",
    "Phân biệt bốn quan hệ và biết chúng ánh xạ sang Python thế nào.",
    "Ghi multiplicity đúng ở cả hai đầu và hiểu ai phải kiểm tra nó.",
    "Dùng cây quyết định IS-A / uses / owns / has / knows để chọn quan hệ.",
    "Chuyển biểu đồ thành skeleton Python và ngược lại."
  ],
  sections: [
    {
      id: "box",
      kind: "theory",
      title: "UML và class box",
      blocks: [
        { t: "p", html: "UML là ngôn ngữ mô hình hoá trực quan, độc lập với ngôn ngữ lập trình. Biểu đồ lớp (class diagram) trả lời ba câu: có những lớp nào, mỗi lớp chứa gì, và chúng liên quan với nhau ra sao. Nó dùng để thiết kế trước khi code và để giải thích code cho người khác." },
        { t: "p", html: "Một class box có ba ngăn: tên, thuộc tính, thao tác. Kiểu ghi sau dấu hai chấm. Visibility: <code>+</code> public, <code>-</code> private, <code>#</code> protected. <u>Gạch chân</u> biểu thị thành viên static (class attribute như <code>school</code>, <code>@classmethod</code> hoặc <code>@staticmethod</code>)." },
        { t: "code", code: "class Fraction:\n    def __init__(self, num: int, den: int) -> None:\n        self._num = num\n        self._den = den\n\n    def add(self, other: \"Fraction\") -> \"Fraction\":\n        ...\n\n    def reduce(self) -> None:\n        ...\n\n    def __str__(self) -> str:\n        return f\"{self._num}/{self._den}\"", caption: "Skeleton tương ứng: - _num, - _den; + add(other: Fraction): Fraction." },
        {
          t: "table",
          head: ["UML", "Ý nghĩa", "Python"],
          rows: [
            ["<code>+ name</code>", "public", "<code>name</code>"],
            ["<code>- name</code>", "private", "<code>_name</code> (hoặc <code>__name</code>, chương 05)"],
            ["<code># name</code>", "protected", "<code>_name</code> — chỉ là quy ước"],
            ["<code>name: type</code>", "attribute có kiểu", "<code>self.name: type = ...</code>"],
            ["<code>op(p: T): R</code>", "operation", "<code>def op(self, p: T) -> R:</code>"],
            ["<u>gạch chân</u>", "static", "class attribute / <code>@classmethod</code> / <code>@staticmethod</code>"]
          ],
          caption: "Python không có private thật; visibility được biểu diễn bằng quy ước tên."
        },
        { t: "note", tone: "info", html: "Ngoài các quan hệ <em>has-a / uses</em>, UML còn dùng đường liền kèm <strong>tam giác rỗng</strong> chỉ về lớp cha để vẽ kế thừa (<em>IS-A</em>, chẳng hạn <code>Person ◁—— Student</code>). Phần này học kỹ ở chương 07." },
        { t: "note", tone: "key", html: "Số lượng lớp không phải thước đo chất lượng. Một box chỉ nên tồn tại nếu nó có dữ liệu và hành vi riêng, hoặc đại diện cho một khái niệm mà người đọc cần thấy." }
      ]
    },
    {
      id: "assoc",
      kind: "theory",
      title: "Association, multiplicity và navigability",
      blocks: [
        { t: "p", html: "<strong>Association</strong> là liên kết lâu dài: A lưu tham chiếu tới B trong một attribute. Đường liền, có thể có mũi tên chỉ chiều biết (navigability). Nếu không có mũi tên, cả hai biết nhau." },
        { t: "code", code: "class Course:\n    def __init__(self, code: str) -> None:\n        self.code = code\n\nclass Student:\n    def __init__(self, name: str) -> None:\n        self.name = name\n        self.courses: list[Course] = []   # 1..*\n\n    def enroll(self, course: Course) -> None:\n        self.courses.append(course)\n\nan = Student(\"An\")\nan.enroll(Course(\"CSC10003\"))\nan.enroll(Course(\"CSC10004\"))\nprint([c.code for c in an.courses])  # ['CSC10003', 'CSC10004']" },
        {
          t: "table",
          head: ["Multiplicity", "Nghĩa", "Kiểu Python thường dùng"],
          rows: [
            ["<code>1</code>", "đúng một", "<code>course: Course</code>"],
            ["<code>0..1</code>", "không hoặc một", "<code>mentor: Teacher | None</code>"],
            ["<code>*</code> / <code>0..*</code>", "không hoặc nhiều", "<code>courses: list[Course]</code>"],
            ["<code>1..*</code>", "ít nhất một", "<code>list[...]</code> + kiểm tra không rỗng trong <code>__init__</code>"],
            ["<code>n..m</code>", "từ n đến m", "<code>list[...]</code> + kiểm tra kích thước trong method"]
          ],
          caption: "Python không tự kiểm tra multiplicity; method của bạn phải làm việc đó."
        },
        { t: "p", html: "Association hai chiều cần một method cập nhật cả hai phía, nếu không hai danh sách sẽ lệch nhau. Chỉ dùng hai chiều khi thật sự cần; một chiều ít lỗi hơn." },
        { t: "code", code: "class Course:\n    def __init__(self, code: str) -> None:\n        self.code = code\n        self.students: list[\"Student\"] = []\n\nclass Student:\n    def __init__(self, name: str) -> None:\n        self.name = name\n        self.courses: list[Course] = []\n\n    def enroll(self, course: Course) -> None:\n        self.courses.append(course)\n        course.students.append(self)   # giữ cả hai phía\n\nan = Student(\"An\")\noop = Course(\"CSC10003\")\nan.enroll(oop)\nprint(oop.students[0].name)  # An" }
      ]
    },
    {
      id: "has",
      kind: "theory",
      title: "Aggregation và composition: hai kiểu “has-a”",
      blocks: [
        { t: "p", html: "Cả hai đều là quan hệ toàn thể–bộ phận. Khác biệt nằm ở <strong>quyền sở hữu và vòng đời</strong>: bộ phận có được chia sẻ không, và khi cái toàn thể chết thì bộ phận có chết theo không." },
        { t: "p", html: "<strong>Aggregation</strong> (kim cương rỗng ở phía toàn thể): bộ phận được tạo bên ngoài, truyền vào, có thể thuộc nhiều cái toàn thể. Ví dụ: Department — Teacher." },
        { t: "code", code: "class Teacher:\n    def __init__(self, name: str) -> None:\n        self.name = name\n\nclass Department:\n    def __init__(self, name: str) -> None:\n        self.name = name\n        self.teachers: list[Teacher] = []\n\n    def add(self, teacher: Teacher) -> None:\n        self.teachers.append(teacher)   # không copy\n\nhoang = Teacher(\"Hoang\")\nse = Department(\"Software Engineering\")\nai = Department(\"Artificial Intelligence\")\nse.add(hoang)\nai.add(hoang)                # một teacher, hai department\nprint(len(se.teachers), len(ai.teachers))  # 1 1" },
        { t: "p", html: "<strong>Composition</strong> (kim cương đặc ở phía toàn thể): cái toàn thể tự tạo hoặc copy các bộ phận bên trong, và thường giữ tham chiếu duy nhất tới chúng. Ví dụ: Polygon — Point." },
        { t: "code", code: "Coord = tuple[float, float]\n\nclass Point:\n    def __init__(self, x: float, y: float) -> None:\n        self.x, self.y = x, y\n\nclass Polygon:\n    def __init__(self, pts: list[Coord]) -> None:\n        if len(pts) < 3:\n            raise ValueError(\"need >= 3 points\")\n        self._points = [Point(x, y) for x, y in pts]\n\n    def size(self) -> int:\n        return len(self._points)\n\ntri = Polygon([(0, 0), (3, 0), (0, 4)])\nprint(tri.size())  # 3" },
        { t: "compare", wrongTitle: "Composition khi part được chia sẻ", wrongCode: "class Department:\n    def add(self, name: str) -> None:\n        # copy: mỗi khoa có Teacher riêng\n        self.teachers.append(Teacher(name))\n\nse, ai = Department(\"SE\"), Department(\"AI\")\nse.add(\"Hoang\")\nai.add(\"Hoang\")   # hai object khác nhau\nse.teachers[0].name = \"Hoang (SE)\"\nprint(ai.teachers[0].name)  # vẫn là Hoang", wrongNote: "Nghiệp vụ nói một giảng viên thuộc hai khoa, nhưng code đã tạo hai bản sao. Kim cương đặc ở đây là sai: part không còn là một thực thể chung.", rightTitle: "Aggregation: chia sẻ đúng object", rightCode: "class Department:\n    def add(self, teacher: Teacher) -> None:\n        self.teachers.append(teacher)\n\nse = Department(\"SE\")\nai = Department(\"AI\")\nhoang = Teacher(\"Hoang\")\nse.add(hoang)\nai.add(hoang)   # cùng một object\nse.teachers[0].name = \"Hoang (SE)\"\nprint(ai.teachers[0].name)  # Hoang (SE)", rightNote: "Part sống độc lập và có thể thuộc nhiều toàn thể. Biểu đồ dùng kim cương rỗng ở phía Department." },
        {
          t: "table",
          head: ["", "Aggregation", "Composition"],
          rows: [
            ["Ký hiệu", "kim cương rỗng ở toàn thể", "kim cương đặc ở toàn thể"],
            ["Đọc là", "A có B", "A được tạo nên từ B"],
            ["B thuộc nhiều A?", "có, có thể chia sẻ", "không, thuộc một A"],
            ["Ai tạo B?", "bên ngoài, truyền vào", "A tự tạo hoặc copy"],
            ["Ví dụ", "Department — Teacher, Playlist — Song", "Polygon — Point, Order — OrderLine"],
            ["Vòng đời", "B sống độc lập", "B chết cùng A nếu không còn tham chiếu"]
          ],
          caption: "Chương 04 sẽ nối hai khái niệm này với reference counting của Python."
        },
        { t: "diagram", caption: "Library sở hữu Book (composition) nhưng chỉ mượn Member từ bên ngoài (aggregation); Member liên kết lâu dài với Book đang mượn. Các thuộc tính tham chiếu (_books, _members, borrowed) được thể hiện bằng đường nối nên không lặp lại trong box.", spec: {
          width: 680, height: 350,
          boxes: [
            { x: 24, y: 90, w: 190, name: "Library", attrs: ["- name: str"], ops: ["+ add_book(isbn, title)", "+ register(m)", "+ lend(isbn, m): bool"] },
            { x: 460, y: 20, w: 190, name: "Book", attrs: ["+ isbn: str", "+ title: str", "+ available: bool"] },
            { x: 460, y: 235, w: 190, name: "Member", attrs: ["+ name: str"], ops: ["+ can_borrow(): bool"] }
          ],
          edges: [
            { type: "comp", x1: 214, y1: 130, x2: 460, y2: 72, label: "owns", m1: "1", m1dx: 16, m1dy: -10, m2: "0..*", m2dx: -28, m2dy: -8 },
            { type: "agg", x1: 214, y1: 190, x2: 460, y2: 270, label: "has", m1: "*", m1dx: 16, m1dy: -8, m2: "*", m2dx: -14, m2dy: -8 },
            { type: "assoc", x1: 555, y1: 235, x2: 555, y2: 120, label: "borrows", lx: 595, ly: 180, m1: "0..*", m1dx: 10, m1dy: -8, m2: "0..5", m2dx: 10, m2dy: 14 }
          ]
        } }
      ]
    },
    {
      id: "dep",
      kind: "theory",
      title: "Dependency và thang độ mạnh",
      blocks: [
        { t: "p", html: "<strong>Dependency</strong> là quan hệ yếu nhất: B chỉ xuất hiện trong tham số, biến cục bộ hoặc kiểu trả về của method thuộc A. A không có attribute kiểu B, nên A không giữ B lâu dài." },
        { t: "code", code: "class Student:\n    def __init__(self, name: str, gpa: float) -> None:\n        self.name = name\n        self.gpa = gpa\n\nclass ReportPrinter:\n    '''Uses Student, but does not store one.'''\n\n    def print_line(self, s: Student) -> None:\n        print(f\"{s.name:<6}{s.gpa:>5.2f}\")\n\n    def best(self, group: list[Student]) -> Student:\n        return max(group, key=lambda s: s.gpa)\n\nprinter = ReportPrinter()\ngroup = [Student(\"An\", 8.5), Student(\"Binh\", 9.1)]\nprinter.print_line(printer.best(group))  # Binh 9.10" },
        { t: "p", html: "Thang độ mạnh tăng dần: <strong>dependency</strong> (chỉ dùng) &lt; <strong>association</strong> (biết lâu dài) &lt; <strong>aggregation</strong> (có như bộ phận chia sẻ) &lt; <strong>composition</strong> (được tạo nên từ, sở hữu riêng)." },
        {
          t: "table",
          head: ["Câu hỏi (hỏi từ trên xuống)", "Nếu có → chọn"],
          rows: [
            ["B có phải một loại A? (IS-A)", "Inheritance"],
            ["A chỉ dùng B bên trong method?", "Dependency"],
            ["A được tạo nên từ B, và B chỉ thuộc A?", "Composition"],
            ["A có B như một bộ phận có thể chia sẻ?", "Aggregation"],
            ["A giữ liên kết lâu dài tới B?", "Association"]
          ],
          caption: "Câu trả lời “yes” đầu tiên thắng. Đây là checklist, không phải công thức cứng."
        },
        { t: "sim", id: "uml" },
        { t: "note", tone: "warn", html: "Lỗi mô hình hoá phổ biến: vẽ composition khi bộ phận thực tế được chia sẻ. Nếu một Teacher thuộc hai Department, đó là aggregation — dù code chỉ khác nhau ở chỗ có copy hay không." }
      ]
    },
    {
      id: "code",
      kind: "example",
      title: "Từ biểu đồ đến code và công cụ",
      blocks: [
        { t: "p", html: "Quy trình 5 bước: <strong>(1)</strong> mỗi box một class; <strong>(2)</strong> attribute thành gán trong <code>__init__</code> kèm type hint, <code>-</code> thành <code>_</code>; <strong>(3)</strong> operation thành chữ ký method, thân có thể <code>raise NotImplementedError</code>; <strong>(4)</strong> quan hệ thành attribute hoặc parameter; <strong>(5)</strong> chạy mypy trên skeleton rồi mới cài đặt." },
        { t: "code", code: "class Library:\n    def __init__(self, name: str) -> None:\n        self.name = name\n        self._books: dict[str, Book] = {}      # composition\n        self._members: list[Member] = []       # aggregation\n\n    def add_book(self, isbn: str, title: str) -> None:\n        self._books[isbn] = Book(isbn, title)  # tự tạo part\n\n    def register(self, m: Member) -> None:\n        self._members.append(m)                # nhận part từ ngoài\n\n    def lend(self, isbn: str, m: Member) -> bool:\n        raise NotImplementedError" },
        { t: "p", html: "PlantUML cho phép vẽ bằng text và lưu cạnh code trong Git. Đây là lựa chọn tốt cho đồ án vì diff được và không cần mở công cụ đồ hoạ." },
        { t: "code", lang: "plantuml", code: "@startuml\nclass Student {\n  - name: str\n  + enroll(c: Course)\n}\nclass Course {\n  - code: str\n}\nclass Lesson\nclass Teacher {\n  - name: str\n}\nclass Room\n\nStudent \"*\" --> \"1..*\" Course : attends\nCourse *-- \"1..*\" Lesson\nCourse o-right- \"1\" Teacher\nLesson .right.> Room : uses\n@enduml", caption: "Association, composition (filled diamond), aggregation (hollow), dependency (dashed)." },
        {
          t: "table",
          head: ["PlantUML", "Quan hệ"],
          rows: [
            ["<code>A ..&gt; B</code>", "dependency"],
            ["<code>A --&gt; B</code>", "association"],
            ["<code>A o-- B</code>", "aggregation (A là toàn thể)"],
            ["<code>A *-- B</code>", "composition (A là toàn thể)"],
            ["<code>A &lt;|-- B</code>", "B là một loại A (inheritance, chương 07)"]
          ]
        },
        { t: "p", html: "Công cụ khác: draw.io (kéo thả), Mermaid (render trong Markdown), pyreverse (<code>pyreverse -o png src/library</code>) sinh biểu đồ từ code. Môn học yêu cầu nộp ảnh PNG/PDF kèm source." },
        { t: "note", tone: "bad", html: "Năm lỗi thường gặp: (1) vừa vẽ đường association vừa liệt kê attribute trùng; (2) thiếu multiplicity; (3) composition khi part được chia sẻ; (4) lẫn has-a (kim cương) với is-a (tam giác); (5) mũi tên sai chiều — tam giác chỉ về lớp tổng quát, kim cương nằm ở phía toàn thể." }
      ]
    }
  ],
  exercises: [
    {
      id: "library",
      title: "Library: composition và aggregation trong code",
      file: "library.py",
      brief: "Cài đặt biểu đồ Library bằng Python: thư viện tự tạo Book, nhưng chỉ đăng ký Member được truyền vào, và giới hạn 5 sách mỗi người.",
      tasks: [
        "<code>Book(isbn, title)</code>, <code>Member(name)</code> với <code>borrowed: list[Book]</code>, <code>MAX_LOANS = 5</code>, <code>can_borrow()</code>.",
        "Composition: <code>Library.add_book(isbn, title)</code> tự tạo Book; ISBN trùng → <code>ValueError</code>.",
        "Aggregation: <code>register(m)</code> lưu đúng object Member, chỉ một lần.",
        "<code>lend(isbn, member) -> bool</code>: False nếu sách đang mượn hoặc member đã đủ 5 sách.",
        "<code>give_back(isbn, member) -> bool</code>: False nếu member không mượn sách đó.",
        "Trong <code>lend</code>: member chưa đăng ký → <code>ValueError</code>; ISBN không tồn tại (ở <code>lend</code>/<code>give_back</code>) → <code>KeyError</code>."
      ],
      expected: "[True, True, True, True, True, False]\nTrue 4\nFalse True\nError: Binh is not registered",
      starter: "class Book:\n    def __init__(self, isbn: str, title: str) -> None:\n        self.isbn = isbn\n        self.title = title\n        self.available = True\n\n\nclass Member:\n    MAX_LOANS = 5\n\n    def __init__(self, name: str) -> None:\n        self.name = name\n        self.borrowed: list[Book] = []\n\n    def can_borrow(self) -> bool:\n        ...\n\n\nclass Library:\n    def __init__(self, name: str) -> None:\n        self.name = name\n        self._books: dict[str, Book] = {}\n        self._members: list[Member] = []\n\n    def add_book(self, isbn: str, title: str) -> None:\n        ...\n\n    def register(self, m: Member) -> None:\n        ...\n\n    def lend(self, isbn: str, m: Member) -> bool:\n        ...\n\n    def give_back(self, isbn: str, m: Member) -> bool:\n        ...\n",
      tests: "lib = Library('FIT')\nfor i in range(7):\n    lib.add_book(str(i), 'Book ' + str(i))\nan, binh = Member('An'), Member('Binh')\nlib.register(an)\n\nresult = [lib.lend(str(i), an) for i in range(6)]\nassert result == [True, True, True, True, True, False], result\nassert lib.give_back('0', an) is True\nassert len(an.borrowed) == 4, len(an.borrowed)\nassert lib.lend('1', an) is False\nassert lib.lend('5', an) is True\n\ntry:\n    lib.lend('6', binh)\nexcept ValueError as err:\n    assert 'Binh' in str(err), str(err)\nelse:\n    raise AssertionError('member chua dang ky phai ValueError')\n\ntry:\n    lib.add_book('0', 'Duplicate')\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('ISBN trung phai ValueError')\n\ntry:\n    lib.lend('999', an)\nexcept KeyError:\n    pass\nelse:\n    raise AssertionError('ISBN khong ton tai phai KeyError')\n\nassert lib.give_back('3', binh) is False\nassert lib.give_back('6', an) is False\nassert len(an.borrowed) == 5\n\nlib2 = Library('Other')\nlib2.add_book('x', 'X')\nassert lib2.register(an) is None\nlib2.register(an)\nassert len(lib2._members) == 1, 'register trung member khong duoc nhan doi'\n",
      solution: "class Book:\n    def __init__(self, isbn: str, title: str) -> None:\n        self.isbn = isbn\n        self.title = title\n        self.available = True\n\n\nclass Member:\n    MAX_LOANS = 5\n\n    def __init__(self, name: str) -> None:\n        self.name = name\n        self.borrowed: list[Book] = []\n\n    def can_borrow(self) -> bool:\n        return len(self.borrowed) < Member.MAX_LOANS\n\n\nclass Library:\n    def __init__(self, name: str) -> None:\n        self.name = name\n        self._books: dict[str, Book] = {}\n        self._members: list[Member] = []\n\n    def add_book(self, isbn: str, title: str) -> None:\n        if isbn in self._books:\n            raise ValueError(f\"duplicate isbn: {isbn}\")\n        self._books[isbn] = Book(isbn, title)\n\n    def register(self, m: Member) -> None:\n        if m not in self._members:\n            self._members.append(m)\n\n    def lend(self, isbn: str, m: Member) -> bool:\n        if m not in self._members:\n            raise ValueError(f\"{m.name} is not registered\")\n        book = self._books[isbn]\n        if not book.available or not m.can_borrow():\n            return False\n        book.available = False\n        m.borrowed.append(book)\n        return True\n\n    def give_back(self, isbn: str, m: Member) -> bool:\n        book = self._books[isbn]\n        if book not in m.borrowed:\n            return False\n        m.borrowed.remove(book)\n        book.available = True\n        return True\n",
      hint: "Kiểm tra member trước hay ISBN trước? Slide kiểm tra member chưa đăng ký trước, nên <code>lend('999', member lạ)</code> sẽ là ValueError chứ không phải KeyError. Dùng <code>book in m.borrowed</code> — Book không định nghĩa <code>__eq__</code> nên so sánh identity, đúng ý."
    },
    {
      id: "diagram",
      title: "Vẽ biểu đồ lớp cho hệ thống khách sạn",
      file: "hotel.puml",
      manual: true,
      brief: "Bài tập mô hình hoá, không chấm tự động. Lấy lại hệ thống khách sạn ở chương 02 và thể hiện thiết kế bằng PlantUML.",
      tasks: [
        "Năm lớp: <code>Hotel</code>, <code>Room</code>, <code>Guest</code>, <code>Reservation</code>, <code>Payment</code> với attribute có kiểu.",
        "Visibility: <code>+</code> cho public, <code>-</code> cho <code>_name</code>; method có parameter và kiểu trả về.",
        "Mỗi quan hệ: đúng loại, multiplicity hai đầu, nhãn động từ.",
        "Quyết định và thể hiện: Hotel sở hữu gì? Guest có thuộc Hotel không? Ai tạo Payment, một Reservation có mấy Payment?",
        "Dưới biểu đồ, một câu cho mỗi quan hệ giải thích quyền sở hữu / vòng đời / chia sẻ."
      ],
      checklist: [
        "Biểu đồ render không lỗi (plantuml.com hoặc plugin).",
        "Room thuộc đúng một Hotel (composition); Guest độc lập (aggregation/association).",
        "Reservation nối Guest với Room, có khoảng ngày; multiplicity hợp lý.",
        "Payment do Reservation tạo, gắn với đúng một reservation.",
        "Mỗi đường có multiplicity ở cả hai đầu và một nhãn động từ.",
        "Có một câu giải thích cho từng quan hệ."
      ],
      hint: "Đọc lại yêu cầu chương 02: một Reservation có <code>nights()</code>, <code>total_price()</code>, <code>pay(method)</code>, <code>is_paid()</code>. Nếu một reservation chỉ thanh toán một lần, multiplicity Payment là 0..1; nếu cho trả nhiều lần, là 0..* — hãy chọn và ghi rõ giả định."
    }
  ],
  quiz: [
    {
      type: "mcq",
      ref: "has",
      q: "Kim cương đặc nằm ở phía nào và biểu diễn quan hệ gì?",
      options: [
        "Phía bộ phận, aggregation.",
        "Phía toàn thể, composition.",
        "Phía lớp cha, inheritance.",
        "Phía client, dependency."
      ],
      answer: 1,
      why: "Kim cương luôn nằm ở phía toàn thể. Đặc là composition (sở hữu riêng), rỗng là aggregation (chia sẻ)."
    },
    {
      type: "mcq",
      ref: "dep",
      q: "Quan hệ nào phù hợp nhất: <code>ReportPrinter</code> nhận <code>Student</code> làm tham số cho method <code>print_line</code> và không lưu lại?",
      options: ["Association", "Aggregation", "Composition", "Dependency"],
      answer: 3,
      why: "Chỉ dùng trong tham số/biến cục bộ, không có attribute kiểu Student → dependency (đường đứt nét)."
    },
    {
      type: "mcq",
      ref: "has",
      q: "Một <code>Playlist</code> giữ các <code>Song</code> được người dùng thêm vào; cùng một bài hát có thể nằm trong nhiều playlist. Đây là:",
      options: ["Composition", "Aggregation", "Inheritance", "Dependency"],
      answer: 1,
      why: "Bài hát được tạo bên ngoài và chia sẻ giữa nhiều playlist → aggregation (kim cương rỗng)."
    },
    {
      type: "mcq",
      ref: "assoc",
      q: "Multiplicity <code>1..*</code> ở đầu <code>Course</code> của quan hệ Student–Course nghĩa là gì?",
      options: [
        "Một student có nhiều nhất một course.",
        "Một student tham gia ít nhất một course.",
        "Một course có đúng một student.",
        "Không có ràng buộc nào."
      ],
      answer: 1,
      why: "<code>1..*</code> là “một hoặc nhiều”. Nếu ghi ở phía Course khi đọc từ Student, nghĩa là mỗi student có ít nhất một course. Python không tự kiểm tra; method phải làm."
    },
    {
      type: "mcq",
      ref: "has",
      q: "Trong Python, quan hệ composition thường được cài đặt bằng cách nào?",
      options: [
        "Nhận object từ tham số rồi append vào list.",
        "Tự tạo hoặc copy bộ phận bên trong cái toàn thể.",
        "Kế thừa từ lớp bộ phận.",
        "Chỉ dùng trong tham số method."
      ],
      answer: 1,
      why: "Composition = toàn thể tạo/copy part và giữ tham chiếu riêng. Nhận object từ ngoài là aggregation; chỉ dùng trong tham số là dependency."
    },
    {
      type: "mcq",
      ref: "has",
      q: "UML: <code>Library</code> giữ <code>dict[str, Book]</code> và tự tạo Book trong <code>add_book</code>. Quan hệ đúng là:",
      options: ["Library o-- Book", "Library *-- Book", "Library ..> Book", "Book &lt;|-- Library"],
      answer: 1,
      why: "<code>*--</code> là composition với Library ở phía toàn thể. <code>o--</code> là aggregation, <code>..&gt;</code> là dependency, tam giác là inheritance."
    },
    {
      type: "mcq",
      ref: "box",
      q: "Câu nào KHÔNG phải lỗi mô hình hoá thường gặp?",
      options: [
        "Thiếu multiplicity ở một đầu association.",
        "Dùng composition cho bộ phận được chia sẻ giữa nhiều whole.",
        "Vẽ tam giác inheritance chỉ về lớp tổng quát.",
        "Liệt kê attribute trùng với đường association."
      ],
      answer: 2,
      why: "Tam giác phải chỉ về lớp tổng quát — đó là quy tắc đúng, không phải lỗi. Ba ý còn lại đều là lỗi thường gặp trong slide."
    }
  ]
});
