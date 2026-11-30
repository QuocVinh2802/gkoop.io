class Student:
    '''A student with three subject scores.'''

    def __init__(self, name: str, math: float,
                 physics: float, chemistry: float) -> None:
        '''Create a student and validate every score.'''
        if not name.strip():
            raise ValueError("empty name")
        for score in (math, physics, chemistry):
            if not 0 <= score <= 10:
                raise ValueError(f"invalid score: {score}")
        self.name = name
        self.math = math
        self.physics = physics
        self.chemistry = chemistry

    def average(self) -> float:
        '''Return the mean of the three scores, rounded to 2 decimals.'''
        return round((self.math + self.physics + self.chemistry) / 3, 2)

    def rank(self) -> str:
        '''Return the rank based on the rounded average.'''
        avg = self.average()
        if avg >= 8.5:
            return "Excellent"
        if avg >= 7:
            return "Good"
        if avg >= 5:
            return "Average"
        return "Weak"

    def __str__(self) -> str:
        '''Return a readable one-line description.'''
        return f"{self.name}: {self.average():.2f} ({self.rank()})"


students = [
    Student('An', 9, 8.5, 8.5),
    Student('Binh', 7, 6.5, 8),
    Student('Chi', 5, 4, 6.5),
    Student('Dung', 3, 5, 4),
]
assert str(students[0]) == 'An: 8.67 (Excellent)', str(students[0])
assert str(students[1]) == 'Binh: 7.17 (Good)', str(students[1])
assert str(students[2]) == 'Chi: 5.17 (Average)', str(students[2])
assert str(students[3]) == 'Dung: 4.00 (Weak)', str(students[3])

assert Student('Top', 8.5, 8.5, 8.5).rank() == 'Excellent'
assert Student('Mid', 7, 7, 7).rank() == 'Good'
assert Student('Low', 5, 5, 5).rank() == 'Average'
assert Student('Under', 4.99, 4.99, 4.99).rank() == 'Weak'

for args in [('', 8, 8, 8), ('Em', 11, 8, 8), ('Em', 8, -1, 8)]:
    try:
        Student(*args)
    except ValueError as err:
        assert 'invalid score: 11' in str(err) or 'invalid score: -1' in str(err) or 'empty' in str(err).lower(), str(err)
    else:
        raise AssertionError('du lieu sai phai ValueError: ' + repr(args))

