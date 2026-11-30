class Book:
    def __init__(self, isbn: str, title: str) -> None:
        self._isbn = isbn
        self._title = title
        self._available = True

    @property
    def isbn(self) -> str:
        return self._isbn

    @property
    def title(self) -> str:
        return self._title

    @property
    def available(self) -> bool:
        return self._available

    def check_out(self) -> None:
        if not self._available:
            raise ValueError(f"{self._title!r} is already checked out")
        self._available = False

    def check_in(self) -> None:
        if self._available:
            raise ValueError(f"{self._title!r} is not checked out")
        self._available = True


class Library:
    def __init__(self) -> None:
        self._books: dict[str, Book] = {}

    def add(self, book: Book) -> None:
        if book.isbn in self._books:
            raise ValueError(f"duplicate isbn: {book.isbn}")
        self._books[book.isbn] = book

    def lend(self, isbn: str) -> None:
        self._books[isbn].check_out()

    def give_back(self, isbn: str) -> None:
        self._books[isbn].check_in()

    def is_available(self, isbn: str) -> bool:
        return self._books[isbn].available


lib = Library()
lib.add(Book('111', 'Clean Code'))
lib.lend('111')
assert lib.is_available('111') is False

try:
    lib.lend('111')
except ValueError as err:
    assert "already checked out" in str(err), str(err)
else:
    raise AssertionError('muon lan hai phai ValueError')

lib.give_back('111')
assert lib.is_available('111') is True

try:
    lib.give_back('111')
except ValueError:
    pass
else:
    raise AssertionError('tra sach chua muon phai ValueError')

try:
    lib.add(Book('111', 'Duplicate'))
except ValueError:
    pass
else:
    raise AssertionError('ISBN trung phai ValueError')

try:
    lib.lend('999')
except KeyError:
    pass
else:
    raise AssertionError('ISBN la phai KeyError')

book = lib._books['111']
try:
    book.available = False
except AttributeError:
    pass
else:
    raise AssertionError('available phai read-only')

