from typing import override


class Person:
    def __init__(self, name: str, birth_year: int) -> None:
        if not name.strip():
            raise ValueError("name must not be empty")
        self.name = name
        self.birth_year = birth_year

    def describe(self) -> str:
        return f"{self.name} ({self.birth_year})"


class Student(Person):
    def __init__(self, name: str, birth_year: int,
                 sid: str, gpa: float) -> None:
        super().__init__(name, birth_year)
        if not 0 <= gpa <= 4:
            raise ValueError(f"invalid GPA: {gpa}")
        self.sid = sid
        self.gpa = gpa

    @override
    def describe(self) -> str:
        return f"{super().describe()} | student {self.sid}, GPA {self.gpa:.2f}"


class Lecturer(Person):
    def __init__(self, name: str, birth_year: int, title: str) -> None:
        super().__init__(name, birth_year)
        self.title = title
        self.courses: list[str] = []

    def add_course(self, code: str) -> None:
        if code in self.courses:
            raise ValueError(f"duplicate course: {code}")
        self.courses.append(code)

    @override
    def describe(self) -> str:
        codes = ", ".join(self.courses) if self.courses else "none"
        return f"{self.title} {super().describe()} | courses: {codes}"


an = Student('An', 2005, '23127001', 3.5)
hoang = Lecturer('Hoang', 1985, 'Dr.')
hoang.add_course('CSC10003')
hoang.add_course('CSC10002')

assert an.describe() == 'An (2005) | student 23127001, GPA 3.50', an.describe()
assert hoang.describe() == 'Dr. Hoang (1985) | courses: CSC10003, CSC10002', hoang.describe()
assert isinstance(hoang, Person) is True
assert isinstance(an, Lecturer) is False

empty = Lecturer('Binh', 1990, 'MSc.')
assert empty.describe() == 'MSc. Binh (1990) | courses: none', empty.describe()

try:
    Student('Binh', 2005, '23127002', 4.5)
except ValueError as err:
    assert 'invalid GPA: 4.5' in str(err), str(err)
else:
    raise AssertionError('GPA 4.5 phai ValueError')

try:
    hoang.add_course('CSC10003')
except ValueError:
    pass
else:
    raise AssertionError('course trung phai ValueError')

try:
    Person('', 2005)
except ValueError:
    pass
else:
    raise AssertionError('ten rong phai ValueError')

assert isinstance(Student('X', 2000, '1', 4), Person)

