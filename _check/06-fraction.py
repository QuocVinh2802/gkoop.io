from functools import total_ordering
from math import gcd


@total_ordering
class Fraction:
    def __init__(self, num: int = 0, den: int = 1) -> None:
        if not isinstance(num, int) or not isinstance(den, int):
            raise TypeError("num and den must be int")
        if den == 0:
            raise ZeroDivisionError("denominator must not be 0")
        if den < 0:
            num, den = -num, -den
        g = gcd(abs(num), den)
        self._num = num // g
        self._den = den // g

    @property
    def num(self) -> int:
        return self._num

    @property
    def den(self) -> int:
        return self._den

    def __repr__(self) -> str:
        return f"Fraction({self._num}, {self._den})"

    def __str__(self) -> str:
        if self._den == 1:
            return str(self._num)
        return f"{self._num}/{self._den}"

    @staticmethod
    def _as_fraction(other: object) -> "Fraction | None":
        if isinstance(other, Fraction):
            return other
        if isinstance(other, int):
            return Fraction(other)
        return None

    def __eq__(self, other: object) -> bool:
        f = self._as_fraction(other)
        if f is None:
            if isinstance(other, float):
                return self._num / self._den == other
            return NotImplemented
        return self._num * f.den == f.num * self._den

    def __lt__(self, other: "Fraction") -> bool:
        f = self._as_fraction(other)
        if f is None:
            return NotImplemented
        return self._num * f.den < f.num * self._den

    def __hash__(self) -> int:
        if self._den == 1:
            return hash(self._num)
        return hash((self._num, self._den))

    def __add__(self, other: object) -> "Fraction":
        f = self._as_fraction(other)
        if f is None:
            return NotImplemented
        return Fraction(self._num * f.den + f.num * self._den,
                        self._den * f.den)

    def __radd__(self, other: object) -> "Fraction":
        return self + other

    def __sub__(self, other: object) -> "Fraction":
        f = self._as_fraction(other)
        if f is None:
            return NotImplemented
        return Fraction(self._num * f.den - f.num * self._den,
                        self._den * f.den)

    def __rsub__(self, other: object) -> "Fraction":
        f = self._as_fraction(other)
        if f is None:
            return NotImplemented
        return Fraction(f.num * self._den - self._num * f.den,
                        f.den * self._den)

    def __mul__(self, other: object) -> "Fraction":
        f = self._as_fraction(other)
        if f is None:
            return NotImplemented
        return Fraction(self._num * f.num, self._den * f.den)

    def __rmul__(self, other: object) -> "Fraction":
        return self * other

    def __truediv__(self, other: object) -> "Fraction":
        f = self._as_fraction(other)
        if f is None:
            return NotImplemented
        return Fraction(self._num * f.den, self._den * f.num)

    def __rtruediv__(self, other: object) -> "Fraction":
        f = self._as_fraction(other)
        if f is None:
            return NotImplemented
        return Fraction(f.num * self._den, f.den * self._num)

    def __neg__(self) -> "Fraction":
        return Fraction(-self._num, self._den)

    def __bool__(self) -> bool:
        return self._num != 0


a, b = Fraction(1, 2), Fraction(1, 3)
assert str(a + b) == '5/6', str(a + b)
assert str(a - b) == '1/6'
assert str(a * b) == '1/6'
assert str(a / b) == '3/2'
assert str(1 + a) == '3/2'
assert str(1 - a) == '1/2'
assert str(2 * a) == '1'
assert str(1 / a) == '2'
assert repr(-a) == 'Fraction(-1, 2)', repr(-a)
assert bool(Fraction(0)) is False
assert bool(a) is True
assert str(sum([a, a, a])) == '3/2', str(sum([a, a, a]))
assert [str(f) for f in sorted([a, b, Fraction(1)])] == ['1/3', '1/2', '1']
assert (a == Fraction(2, 4)) is True
assert (a >= b) is True
assert (Fraction(4, 2) == 2) is True
assert len({Fraction(2, 1), 2, Fraction(4, 2)}) == 1

try:
    a + 'x'
except TypeError:
    pass
else:
    raise AssertionError('cong voi str phai TypeError')

try:
    a / Fraction(0)
except ZeroDivisionError:
    pass
else:
    raise AssertionError('chia 0 phai ZeroDivisionError')

try:
    Fraction(1, 0)
except ZeroDivisionError:
    pass
else:
    raise AssertionError('mau 0 phai ZeroDivisionError')

try:
    a.num = 5
except AttributeError:
    pass
else:
    raise AssertionError('num phai read-only')

