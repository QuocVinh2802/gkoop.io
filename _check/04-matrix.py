class Matrix:
    def __init__(self, rows: list[list[float]]) -> None:
        if not rows or not rows[0]:
            raise ValueError("matrix must not be empty")
        width = len(rows[0])
        if any(len(row) != width for row in rows):
            raise ValueError("rows must have the same length")
        # defensive copy: moi hang la mot list rieng
        self._rows = [list(row) for row in rows]

    def shape(self) -> tuple[int, int]:
        return len(self._rows), len(self._rows[0])

    def get(self, i: int, j: int) -> float:
        return self._rows[i][j]

    def set(self, i: int, j: int, value: float) -> None:
        self._rows[i][j] = value

    def __str__(self) -> str:
        return "\n".join(" ".join(str(v) for v in row) for row in self._rows)


import copy

data = [[1, 2], [3, 4]]
m = Matrix(data)
assert m.shape() == (2, 2), m.shape()
assert m.get(0, 0) == 1
assert m.get(1, 1) == 4

data[0][0] = 7
assert m.get(0, 0) == 1, 'Matrix phai copy du lieu nhan vao'

m.set(0, 0, 9)
assert m.get(0, 0) == 9
assert str(m).splitlines() == ['9 2', '3 4'], str(m).splitlines()

for i, j in [(2, 0), (0, 2)]:
    try:
        m.get(i, j)
    except IndexError:
        pass
    else:
        raise AssertionError('phai IndexError: ' + str((i, j)))

for bad in [[], [[1, 2], [3]]]:
    try:
        Matrix(bad)
    except ValueError:
        pass
    else:
        raise AssertionError('phai ValueError: ' + repr(bad))

s = copy.copy(m)
d = copy.deepcopy(m)
s.set(0, 0, 5)
assert m.get(0, 0) == 5, 'copy nong chia se _rows'
assert s._rows is m._rows

d.set(1, 1, 8)
assert m.get(1, 1) == 4, 'deepcopy phai doc lap'
assert d._rows is not m._rows

