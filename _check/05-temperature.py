class Temperature:
    def __init__(self, celsius: float = 0.0) -> None:
        self.celsius = celsius

    @property
    def celsius(self) -> float:
        return self._celsius

    @celsius.setter
    def celsius(self, value: float) -> None:
        if value < -273.15:
            raise ValueError("below absolute zero")
        self._celsius = float(value)

    @property
    def fahrenheit(self) -> float:
        return self._celsius * 9 / 5 + 32

    @fahrenheit.setter
    def fahrenheit(self, value: float) -> None:
        self.celsius = (value - 32) * 5 / 9

    @property
    def kelvin(self) -> float:
        return self._celsius + 273.15

    def __repr__(self) -> str:
        return f"Temperature({self._celsius})"


t = Temperature(25)
assert t.celsius == 25.0
assert t.fahrenheit == 77.0

t.fahrenheit = 212
assert t.celsius == 100.0, t.celsius
assert round(t.kelvin, 2) == 373.15
assert repr(t) == 'Temperature(100.0)', repr(t)

for c in [-300, -273.16]:
    try:
        t.celsius = c
    except ValueError as err:
        assert 'absolute zero' in str(err), str(err)
    else:
        raise AssertionError('phai ValueError: ' + str(c))

t.celsius = -273.15
assert t.kelvin == 0.0

assert sorted(vars(t)) == ['_celsius'], vars(t)

try:
    t.kelvin = 100
except AttributeError:
    pass
else:
    raise AssertionError('kelvin phai read-only')

try:
    t.fahrenheit = -500
except ValueError:
    pass
else:
    raise AssertionError('fahrenheit qua thap phai ValueError')

