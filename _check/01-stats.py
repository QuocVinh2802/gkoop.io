'''Statistics helpers for the OOP course.'''


def stats(*scores: float) -> tuple[float, float, float]:
    '''Return (lowest, highest, average) of the given scores.'''
    if not scores:
        raise ValueError("at least one score is required")
    for score in scores:
        if not 0 <= score <= 10:
            raise ValueError(f"invalid score: {score}")
    average = round(sum(scores) / len(scores), 2)
    return min(scores), max(scores), average


assert stats(8, 6.5, 9.5, 7) == (6.5, 9.5, 7.75), stats(8, 6.5, 9.5, 7)
assert stats(10) == (10, 10, 10.0), stats(10)
assert stats(*[5.5, 9]) == (5.5, 9, 7.25)

try:
    stats()
except ValueError as err:
    assert 'at least one score' in str(err), str(err)
else:
    raise AssertionError('stats() phai nem ValueError')

try:
    stats(8, 11)
except ValueError as err:
    assert 'invalid score: 11' in str(err), str(err)
else:
    raise AssertionError('diem 11 phai bi tu choi')

try:
    stats(-1, 5)
except ValueError:
    pass
else:
    raise AssertionError('diem am phai bi tu choi')

