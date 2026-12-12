"""Deprecated shim — WLCAdapter in wlc.py now uses Open Scriptures morphhb directly."""

from .wlc import (  # noqa: F401
    OSHB_BOOK_MAP,
    WLCAdapter as WLCMorphHBAdapter,
    oshb_morph_to_polyglot,
)

__all__ = ["WLCMorphHBAdapter", "OSHB_BOOK_MAP", "oshb_morph_to_polyglot"]

