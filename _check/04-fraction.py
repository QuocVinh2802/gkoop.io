from math import gcd


class Fraction:
    def __init__(self, num: int = 0, den: int = 1) -> None:
        if not isinstance(num, int) or not isinstance(den, int):
            raise TypeError("num and den must be int")
        if den == 0:
            raise ValueError("den must be != 0")
        if den < 0:
            num, den = -num, -den
        g = gcd(abs(num), den)
        self.num = num // g
        self.den = den // g

    @classmethod
    def from_string(cls, text: str) -> "Fraction":
        parts = text.split("/")
        if len(parts) not in (1, 2):
            raise ValueError(f"invalid fraction: {text!r}")
        try:
            num = int(parts[0].strip())
            den = int(parts[1].strip()) if len(parts) == 2 else 1
        except ValueError:
            raise ValueError(f"invalid fraction: {text!r}") from None
        return cls(num, den)

    @classmethod
    def from_float(cls, x: float) -> "Fraction":
        try:
            num, den = x.as_integer_ratio()
        except (OverflowError, ValueError):
            raise ValueError(f"invalid float: {x}") from None
        return cls(num, den)

    def __str__(self) -> str:
        return f"{self.num}/{self.den}"


assert str(Fraction(2, -4)) == '-1/2', str(Fraction(2, -4))
assert str(Fraction(0, -5)) == '0/1', str(Fraction(0, -5))
assert str(Fraction(6, 8)) == '3/4'
assert str(Fraction()) == '0/1'
assert str(Fraction.from_string(' 6/8 ')) == '3/4', str(Fraction.from_string(' 6/8 '))
assert str(Fraction.from_float(0.75)) == '3/4'
assert Fraction.from_float(0.1).den > 1
try:
    Fraction(1, 0)
except ValueError as err:
    assert 'den' in str(err), str(err)
else:
    raise AssertionError('den 0 phai ValueError')

try:
    Fraction('1', 2)
except TypeError:
    pass
else:
    raise AssertionError('num khong phai int phai TypeError')

for bad in ['1/0', 'a/b', '1/2/3']:
    try:
        Fraction.from_string(bad)
    except ValueError:
        pass
    else:
        raise AssertionError('phai ValueError: ' + bad)

try:
    Fraction.from_float(float('inf'))
except ValueError:
    pass
else:
    raise AssertionError('inf phai ValueError')

assert str(Fraction.from_string('5')) == '5/1'

