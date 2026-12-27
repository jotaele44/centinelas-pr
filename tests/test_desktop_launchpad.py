"""Centinelas's Launch Pad declaration (desktop/config.py).

The screen itself lives in the shared prii_desktop runtime; these tests keep the
declaration true to this repository. They skip when the installed runtime
predates the Launch Pad.
"""

import re
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

launchpad = pytest.importorskip("prii_desktop.launchpad")

from prii_desktop import DesktopConfig  # noqa: E402

from desktop import config  # noqa: E402

ROOT = Path(config.REPO_ROOT)


def _spec():
    return launchpad.launchpad_spec(DesktopConfig.from_module(config))


def test_declaration_is_valid_and_leaves_the_write_guard_alone():
    spec = _spec()
    assert spec is not None and spec.has_modes
    # Operator must not set or replace CENTINELAS_WRITE_TOKEN: the frontend
    # sends no credential, and write authorization is not a user toggle.
    assert spec.operator.token_env is None
    assert "CENTINELAS_WRITE_TOKEN" not in {option.env for option in spec.options}


def test_start_pages_are_real_routes():
    routes = (ROOT / "frontend/src/App.jsx").read_text()
    for page in _spec().start_pages:
        assert f'path="{page.route}"' in routes, page.route


# Every non-GET route the backend serves, with its router prefix applied. Each
# changes state or calls out (handoff receipts, pipeline runs, water-disruption
# evidence, dispatch, delivery, retraction), so a guest is allowed none of them.
WRITES = [
    ("POST", "/handoffs/{item_id}"),
    ("POST", "/run"),
    ("POST", "/water-disruption/capture"),
    ("POST", "/water-disruption/candidates/{candidate_id}/dispatch"),
    ("POST", "/water-disruption/outbox/{outbox_id}/deliver"),
    ("POST", "/water-disruption/candidates/{candidate_id}/retract"),
]


def test_every_non_get_route_is_classified():
    """A new non-GET route anywhere in server/backend fails here until classified.

    A read-only one (search, filter, query, export download) needs an allow entry
    in LAUNCHPAD["guest_guard"] and a test below; a write only needs adding to
    WRITES.
    """
    backend = ROOT / "server" / "backend"
    sources = "\n".join(
        path.read_text() for path in sorted(backend.rglob("*.py")) if "tests" not in path.parts
    )
    declared = re.findall(r"@\w+\.(post|put|patch|delete|api_route)\(", sources)
    assert sorted(declared) == sorted(m.lower() for m, _ in WRITES), declared
    assert "add_api_route(" not in sources


def test_a_guest_is_allowed_no_post_because_every_post_writes(monkeypatch):
    assert _spec().guest_allow == ()
    guard = launchpad.GuestGuard(None, _spec().guest_allow)
    monkeypatch.setenv(launchpad.ACCESS_MODE_ENV, "guest")
    for method, path in WRITES:
        assert not guard.allowed(method, re.sub(r"\{[^}]+\}", "x", path)), path
    assert guard.allowed("GET", "/signals")


def test_options_bind_variables_the_code_reads():
    code = "\n".join(
        (ROOT / "src/centinelas" / name).read_text()
        for name in ("route/dispatch.py", "classify/classifier.py")
    )
    for option in _spec().options:
        assert f'"{option.env}"' in code, option.env


def test_status_counts_the_selected_data_directory(tmp_path, monkeypatch):
    monkeypatch.setenv(config.DATA_ENV_VAR, str(tmp_path))
    # tmp_path is outside home and the repository, so allow it explicitly.
    monkeypatch.setenv("CENTINELAS_DATA_ROOTS", str(tmp_path))
    empty = {row["label"]: row for row in config._launchpad_status()}
    assert empty["Classified signals"]["value"] == "Empty"
    assert list(tmp_path.iterdir()) == []  # a readiness check creates nothing

    for stage, names in {"classified": ("a", "b"), "queue": ("c",), "handoffs": ("h",)}.items():
        (tmp_path / stage).mkdir()
        for name in names:
            (tmp_path / stage / f"{name}.json").write_text("{}")
    (tmp_path / ".seeded").write_text("")
    rows = {row["label"]: row for row in config._launchpad_status()}
    assert rows["Classified signals"]["value"] == "2"
    assert "committed signal ledger" in rows["Classified signals"]["detail"]
    assert rows["Waiting in queue"]["status"] == "warn"
    assert rows["Routed and handed off"]["value"] == "0 routed, 1 handoffs"


def test_status_reports_a_data_directory_outside_the_allowed_folders(tmp_path, monkeypatch):
    # Home is always an allowed root, and on Windows runners tmp_path lies under
    # it (C:\Users\...\AppData\Local\Temp). Point home at a sibling folder so
    # "elsewhere" is outside home and the repository on every OS.
    monkeypatch.setenv("HOME", str(tmp_path / "home"))
    monkeypatch.setenv("USERPROFILE", str(tmp_path / "home"))
    monkeypatch.setenv(config.DATA_ENV_VAR, str(tmp_path / "elsewhere"))
    monkeypatch.delenv("CENTINELAS_DATA_ROOTS", raising=False)
    rows = config._launchpad_status()
    assert [row["label"] for row in rows] == ["Data folder"]
    assert rows[0]["status"] == "fail"
    assert "CENTINELAS_DATA_ROOTS" in rows[0]["detail"]
    assert not (tmp_path / "elsewhere").exists()  # refusing creates nothing
