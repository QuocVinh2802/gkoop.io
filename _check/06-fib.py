from collections.abc import Iterator
from itertools import islice


class FibIterator:
    def __init__(self, count: int) -> None:
        if count < 0:
            raise ValueError("count must be >= 0")
        self._left = count
        self._a, self._b = 0, 1

    def __iter__(self) -> "FibIterator":
        return self

    def __next__(self) -> int:
        if self._left == 0:
            raise StopIteration
        self._left -= 1
        value = self._a
        self._a, self._b = self._b, self._a + self._b
        return value


def fibonacci() -> Iterator[int]:
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b


from itertools import islice

assert list(FibIterator(7)) == [0, 1, 1, 2, 3, 5, 8]
assert list(FibIterator(0)) == []
it = FibIterator(1)
assert next(it) == 0
assert next(it, 'done') == 'done'
assert next(it, 'done') == 'done'

assert list(islice(fibonacci(), 10)) == [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
evens = (x for x in fibonacci() if x % 2 == 0)
assert list(islice(evens, 5)) == [0, 2, 8, 34, 144]
assert next(x for x in fibonacci() if x > 1000) == 1597

for bad in [-1, -10]:
    try:
        FibIterator(bad)
    except ValueError:
        pass
    else:
        raise AssertionError('count am phai ValueError')

f = fibonacci()
assert iter(f) is f
assert len(list(islice(f, 3))) == 3

