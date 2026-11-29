from collections.abc import Callable
from dataclasses import asdict, dataclass
import json


@dataclass(frozen=True)
class Row:
    name: str
    cents: int


@dataclass(frozen=True)
class Report:
    title: str
    rows: tuple[Row, ...]


Renderer = Callable[[Report], str]


def create_renderer(format_name: str) -> Renderer:
    if format_name == "text":
        return lambda report: "\n".join(
            [report.title, *(f"{row.name}: {row.cents}" for row in report.rows)]
        )
    if format_name == "json":
        return lambda report: json.dumps(asdict(report), separators=(",", ":"))
    raise ValueError(f"Unsupported report format: {format_name}")


def with_footer(renderer: Renderer, footer: str) -> Renderer:
    return lambda report: f"{renderer(report)}\n{footer}"


def export_report(
    report: Report, renderer: Renderer, write: Callable[[str], None]
) -> str:
    text = renderer(report)
    write(text)
    return text
