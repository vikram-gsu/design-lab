from dataclasses import dataclass


@dataclass(frozen=True)
class Append:
    text: str


@dataclass(frozen=True)
class Replace:
    find: str
    replacement: str


class TextHistory:
    def __init__(self, initial: str = ""):
        self._text = initial
        self._past: list[str] = []
        self._future: list[str] = []

    @property
    def text(self) -> str:
        return self._text

    def execute(self, edit: Append | Replace) -> str:
        match edit:
            case Append(text):
                result = self._text + text
            case Replace(find, replacement):
                if not find or find not in self._text:
                    raise ValueError("Replace needs nonempty text that exists")
                result = self._text.replace(find, replacement, 1)
            case _:
                raise TypeError("Unsupported edit")
        if result != self._text:
            self._past.append(self._text)
            self._text = result
            self._future.clear()
        return self._text

    def undo(self) -> str:
        if not self._past:
            raise ValueError("Nothing to undo")
        self._future.append(self._text)
        self._text = self._past.pop()
        return self._text

    def redo(self) -> str:
        if not self._future:
            raise ValueError("Nothing to redo")
        self._past.append(self._text)
        self._text = self._future.pop()
        return self._text
