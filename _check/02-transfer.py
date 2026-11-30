class BankAccount:
    '''Balance is never negative.'''

    def __init__(self, number: str, owner: str) -> None:
        self.number = number
        self.owner = owner
        self._balance = 0
        self._history: list[str] = []

    def deposit(self, amount: int) -> None:
        if amount <= 0:
            raise ValueError("invalid amount")
        self._balance += amount
        self._history.append(f"+{amount}")

    def withdraw(self, amount: int) -> bool:
        if amount <= 0:
            raise ValueError("invalid amount")
        if amount > self._balance:
            return False
        self._balance -= amount
        self._history.append(f"-{amount}")
        return True

    def balance(self) -> int:
        return self._balance

    def history(self) -> list[str]:
        return list(self._history)

    def transfer(self, to: "BankAccount", amount: int) -> bool:
        '''Move money between accounts; both balances stay >= 0.'''
        if to is self:
            raise ValueError("cannot transfer to the same account")
        if amount <= 0:
            raise ValueError("invalid amount")
        if not self.withdraw(amount):
            return False
        to.deposit(amount)
        self._history[-1] = f"-{amount} to {to.number}"
        to._history[-1] = f"+{amount} from {self.number}"
        return True

    def __str__(self) -> str:
        return f"{self.owner}: {self._balance}"


an = BankAccount('001', 'An')
binh = BankAccount('002', 'Binh')
an.deposit(500)

assert an.transfer(binh, 200) is True
assert an.transfer(binh, 900) is False
assert an.balance() == 300, an.balance()
assert binh.balance() == 200, binh.balance()
assert an.history() == ['+500', '-200 to 002'], an.history()
assert binh.history() == ['+200 from 001'], binh.history()

try:
    an.transfer(an, 10)
except ValueError as err:
    assert 'same account' in str(err), str(err)
else:
    raise AssertionError('chuyen cho chinh minh phai ValueError')

before_a, before_b = an.balance(), binh.balance()
try:
    an.transfer(binh, -5)
except ValueError:
    pass
else:
    raise AssertionError('amount am phai ValueError')
assert an.balance() == before_a and binh.balance() == before_b, 'that bai phai khong doi so du'

assert an.transfer(binh, 300) is True
assert an.balance() == 0 and binh.balance() == 500
assert an.transfer(binh, 1) is False
assert an.balance() == 0

