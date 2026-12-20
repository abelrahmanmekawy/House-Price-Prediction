import logging
import sys


def configure_logging(level: int = logging.INFO) -> None:
    """Configure root logging once at application startup."""
    root = logging.getLogger()
    if root.handlers:
        # Already configured (e.g. reload) -- avoid duplicate handlers.
        return

    handler = logging.StreamHandler(sys.stdout)
    formatter = logging.Formatter(
        fmt="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )
    handler.setFormatter(formatter)
    root.addHandler(handler)
    root.setLevel(level)
