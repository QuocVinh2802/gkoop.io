class Book:
    def __init__(self, isbn: str, title: str) -> None:
        self.isbn = isbn
        self.title = title
        self.available = True


class Member:
    MAX_LOANS = 5

    def __init__(self, name: str) -> None:
        self.name = name
        self.borrowed: list[Book] = []

    def can_borrow(self) -> bool:
        return len(self.borrowed) < Member.MAX_LOANS


class Library:
    def __init__(self, name: str) -> None:
        self.name = name
        self._books: dict[str, Book] = {}
        self._members: list[Member] = []

    def add_book(self, isbn: str, title: str) -> None:
        if isbn in self._books:
            raise ValueError(f"duplicate isbn: {isbn}")
        self._books[isbn] = Book(isbn, title)

    def register(self, m: Member) -> None:
        if m not in self._members:
            self._members.append(m)

    def lend(self, isbn: str, m: Member) -> bool:
        if m not in self._members:
            raise ValueError(f"{m.name} is not registered")
        book = self._books[isbn]
        if not book.available or not m.can_borrow():
            return False
        book.available = False
        m.borrowed.append(book)
        return True

    def give_back(self, isbn: str, m: Member) -> bool:
        book = self._books[isbn]
        if book not in m.borrowed:
            return False
        m.borrowed.remove(book)
        book.available = True
        return True


lib = Library('FIT')
for i in range(7):
    lib.add_book(str(i), 'Book ' + str(i))
an, binh = Member('An'), Member('Binh')
lib.register(an)

result = [lib.lend(str(i), an) for i in range(6)]
assert result == [True, True, True, True, True, False], result
assert lib.give_back('0', an) is True
assert len(an.borrowed) == 4, len(an.borrowed)
assert lib.lend('1', an) is False
assert lib.lend('5', an) is True

try:
    lib.lend('6', binh)
except ValueError as err:
    assert 'Binh' in str(err), str(err)
else:
    raise AssertionError('member chua dang ky phai ValueError')

try:
    lib.add_book('0', 'Duplicate')
except ValueError:
    pass
else:
    raise AssertionError('ISBN trung phai ValueError')

try:
    lib.lend('999', an)
except KeyError:
    pass
else:
    raise AssertionError('ISBN khong ton tai phai KeyError')

assert lib.give_back('3', binh) is False
assert lib.give_back('6', an) is False
assert len(an.borrowed) == 5

lib2 = Library('Other')
lib2.add_book('x', 'X')
assert lib2.register(an) is None

