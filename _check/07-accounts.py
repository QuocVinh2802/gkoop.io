from typing import override


class Account:
    def __init__(self, owner: str, balance: float = 0.0) -> None:
        self._owner = owner
        if balance < 0:
            raise ValueError("balance must be >= 0")
        self._balance = float(balance)

    @property
    def balance(self) -> float:
        return self._balance

    def deposit(self, amount: float) -> None:
        if amount <= 0:
            raise ValueError("amount must be > 0")
        self._balance += amount

    def withdraw(self, amount: float) -> None:
        if amount <= 0:
            raise ValueError("amount must be > 0")
        if amount > self._balance:
            raise ValueError("insufficient funds")
        self._balance -= amount

    def __str__(self) -> str:
        return f"{type(self).__name__}({self._owner}, {self._balance:.2f})"


class SavingsAccount(Account):
    def __init__(self, owner: str, balance: float = 0.0,
                 rate: float = 0.05) -> None:
        super().__init__(owner, balance)
        self.rate = rate

    def add_interest(self) -> float:
        interest = self._balance * self.rate
        self._balance += interest
        return interest


class CheckingAccount(Account):
    def __init__(self, owner: str, balance: float = 0.0,
                 overdraft: float = 500.0) -> None:
        super().__init__(owner, balance)
        self.overdraft = overdraft

    @override
    def withdraw(self, amount: float) -> None:
        if amount <= 0:
            raise ValueError("amount must be > 0")
        if self._balance - amount < -self.overdraft:
            raise ValueError(f"overdraft limit exceeded for {amount:.2f}")
        self._balance -= amount


s = SavingsAccount('An', 1000, rate=0.05)
interest = s.add_interest()
assert interest == 50.0, interest
assert s.balance == 1050.0

c = CheckingAccount('Binh', 100, overdraft=500)
c.withdraw(400)
assert c.balance == -300.0, c.balance

s.withdraw(700)
assert s.balance == 350.0, s.balance
try:
    c.withdraw(700)
except ValueError as err:
    assert 'overdraft' in str(err), str(err)
else:
    raise AssertionError('rut 700 phai ValueError')

assert str(s) == 'SavingsAccount(An, 350.00)', str(s)
assert str(c) == 'CheckingAccount(Binh, -300.00)', str(c)

for amount in [0, -1]:
    try:
        c.deposit(amount)
    except ValueError:
        pass
    else:
        raise AssertionError('deposit am phai ValueError')

c2 = CheckingAccount('Chi', 100, overdraft=50)
try:
    c2.withdraw(200)
except ValueError as err:
    assert 'overdraft limit exceeded for 200.00' in str(err), str(err)
else:
    raise AssertionError('vuot overdraft phai ValueError')
assert c2.balance == 100

try:
    s.balance = 0
except AttributeError:
    pass
else:
    raise AssertionError('balance phai read-only')

assert isinstance(c, Account)

