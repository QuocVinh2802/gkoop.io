from collections.abc import Iterator
from dataclasses import dataclass


@dataclass(frozen=True)
class Book:
    isbn: str
    title: str
    author: str


class Library:
    def __init__(self) -> None:
        self._books: dict[str, Book] = {}

    def add(self, book: Book) -> None:
        if book.isbn in self._books:
            raise ValueError(f"duplicate isbn: {book.isbn}")
        self._books[book.isbn] = book

    def __len__(self) -> int:
        return len(self._books)

    def __contains__(self, isbn: str) -> bool:
        return isbn in self._books

    def __getitem__(self, isbn: str) -> Book:
        return self._books[isbn]

    def __iter__(self) -> Iterator[Book]:
        for book in sorted(self._books.values(), key=lambda b: b.title):
            yield book

    def by_author(self, author: str) -> Iterator[Book]:
        for book in self:
            if book.author == author:
                yield book


lib = Library()
assert len(lib) == 0
assert bool(lib) is False

lib.add(Book('222', 'Python Tricks', 'Bader'))
lib.add(Book('111', 'Fluent Python', 'Ramalho'))
lib.add(Book('333', 'Clean Code', 'Martin'))
lib.add(Book('444', 'Python Testing', 'Bader'))

assert len(lib) == 4
assert bool(lib) is True
assert '111' in lib
assert '999' not in lib
assert lib['333'].title == 'Clean Code'

assert [b.isbn for b in lib] == ['333', '111', '444', '222'], [b.isbn for b in lib]
assert [b.isbn for b in lib.by_author('Bader')] == ['444', '222']
assert [b.isbn for b in lib.by_author('Nobody')] == []

# lap lan hai van day du
twice = [[b.isbn for b in lib] for _ in range(2)]
assert twice[0] == twice[1]

try:
    lib.add(Book('111', 'Duplicate', 'X'))
except ValueError:
    pass
else:
    raise AssertionError('ISBN trung phai ValueError')

try:
    lib['999']
except KeyError:
    pass
else:
    raise AssertionError('ISBN la phai KeyError')

b = Book('1', 'A', 'X')
try:
    b.title = 'B'
except Exception:
    pass
else:
    raise AssertionError('Book phai frozen')

