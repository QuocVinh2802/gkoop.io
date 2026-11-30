def make_report(title: str, *lines: str, sep: str = "-", width: int = 30) -> str:
    if len(sep) != 1 or width < len(title) + 2:
        raise ValueError
    header = f" {title} ".center(width, sep)
    bottom = "".join(sep*width)
    res = "\n".join([header, *lines, bottom])
    return res


print(make_report('WEEK1','chào mọi người','wtf'))