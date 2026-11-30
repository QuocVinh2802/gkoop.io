def make_report(title: str, *lines: str, sep: str = "-",
                width: int = 30) -> str:
    """Build a centred text report."""
    if len(sep) != 1:
        raise ValueError("sep must be one character")
    if width < len(title) + 2:
        raise ValueError("width is too small for the title")
    head = f" {title} ".center(width, sep)
    body = list(lines)
    return "\n".join([head, *body, sep * width])


out = make_report('Week 1', 'OOP intro', 'Python for OOP')
assert out.splitlines() == [
    '----------- Week 1 -----------',
    'OOP intro',
    'Python for OOP',
    '------------------------------',
], out.splitlines()

todo = ['Lab 1', 'Quiz']
out = make_report('TODO', *todo, sep='*', width=16)
assert out.splitlines() == [
    '***** TODO *****',
    'Lab 1',
    'Quiz',
    '****************',
], out.splitlines()

out = make_report('Empty', width=12)
assert out.splitlines() == ['-- Empty ---', '------------'], out.splitlines()

out = make_report('T', 'x', '*')
assert out.splitlines()[1] == 'x', 'line positional phai duoc giu'
assert out.splitlines()[-1] == '-' * 30

try:
    make_report('Abcdef', sep='--')
except ValueError:
    pass
else:
    raise AssertionError('sep dai 2 phai ValueError')

try:
    make_report('Abcdef', width=5)
except ValueError:
    pass
else:
    raise AssertionError('width qua nho phai ValueError')

