type Book = tuple[str, str, int, int]

BOOKS: list[Book] = [
    ("Dune", "Herbert", 1965, 12),
    ("Emma", "Austen", 1815, 30),
    ("Ivanhoe", "Scott", 1819, 12),
    ("Beloved", "Morrison", 1987, 7),
]


def by_title(books: list[Book]) -> list[Book]:
    return sorted(books, key=lambda book: book[0])


def newest_first(books: list[Book]) -> list[Book]:
    return sorted(books, key=lambda book: -book[2])


def most_borrowed(books: list[Book]) -> list[Book]:
    return sorted(books, key=lambda book: (-book[3], book[0]))


def titles(books: list[Book]) -> list[str]:
    return [book[0] for book in books]


BOOKS = [
    ('Dune', 'Herbert', 1965, 12),
    ('Emma', 'Austen', 1815, 30),
    ('Ivanhoe', 'Scott', 1819, 12),
    ('Beloved', 'Morrison', 1987, 7),
]
assert titles(by_title(BOOKS)) == ['Beloved', 'Dune', 'Emma', 'Ivanhoe']
assert titles(newest_first(BOOKS)) == ['Beloved', 'Dune', 'Ivanhoe', 'Emma']
assert titles(most_borrowed(BOOKS)) == ['Emma', 'Dune', 'Ivanhoe', 'Beloved']
assert BOOKS[0] == ('Dune', 'Herbert', 1965, 12), 'input list must not change'

other = [
    ('B', 'x', 2000, 5),
    ('A', 'y', 2001, 5),
    ('C', 'z', 1999, 9),
]
assert titles(by_title(other)) == ['A', 'B', 'C']
assert titles(newest_first(other)) == ['A', 'B', 'C']
assert titles(most_borrowed(other)) == ['C', 'A', 'B']

