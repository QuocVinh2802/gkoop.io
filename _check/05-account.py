class BankAccount:
    def __init__(self, owner: str, balance: int = 0) -> None:
        if not owner.strip():
            raise ValueError("owner must not be empty")
        if balance < 0:
            raise ValueError("balance must be >= 0")
        self._owner = owner
        self._balance = balance

    @property
    def owner(self) -> str:
        return self._owner

    @property
    def balance(self) -> int:
        return self._balance

    def deposit(self, amount: int) -> None:
        if amount <= 0:
            raise ValueError("amount must be > 0")
        self._balance += amount

    def withdraw(self, amount: int) -> None:
        if amount <= 0:
            raise ValueError("amount must be > 0")
        if amount > self._balance:
            raise ValueError("insufficient funds")
        self._balance -= amount

    def __repr__(self) -> str:
        return f"BankAccount({self._owner!r}, {self._balance})"


acc = BankAccount('An', 100)
acc.deposit(50)
acc.withdraw(30)
assert acc.balance == 120, acc.balance
assert acc.owner == 'An'
assert repr(acc) == "BankAccount('An', 120)", repr(acc)

before = acc.balance
for amount in [500, -5, 0]:
    try:
        acc.withdraw(amount)
    except ValueError:
        pass
    else:
        raise AssertionError('phai ValueError: ' + str(amount))
    assert acc.balance == before, 'loi phai khong doi so du'

try:
    acc.balance = 1_000_000
except AttributeError:
    pass
else:
    raise AssertionError('balance phai read-only')

for clamp in [('', 0), ('A', -1)]:
    try:
        BankAccount(*clamp)
    except ValueError:
        pass
    else:
        raise AssertionError('khoi tao sai phai ValueError')

fresh = BankAccount('Binh')
fresh.deposit(1)
assert fresh.balance == 1

