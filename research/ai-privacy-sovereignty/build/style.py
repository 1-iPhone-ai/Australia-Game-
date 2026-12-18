"""Shared chart style: validated reference palette (light mode), thin marks, hairline grid."""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"]
SEQ = ["#cce3fd", "#9dc8f7", "#6aabf1", "#338ced", "#2370cd", "#1757ac", "#0e3d7e"]
TEXT, TEXT2, GRID, SURF = "#191919", "#666666", "#e6e6e6", "#ffffff"
GRAY = "#b5b5b5"

def apply():
    plt.rcParams.update({
        "font.family": "DejaVu Sans", "font.size": 9.5,
        "axes.edgecolor": GRID, "axes.labelcolor": TEXT2, "axes.titlecolor": TEXT,
        "axes.titlesize": 12, "axes.titleweight": "bold", "axes.titlelocation": "left",
        "axes.spines.top": False, "axes.spines.right": False,
        "axes.grid": True, "axes.axisbelow": True, "grid.color": GRID, "grid.linewidth": 0.6,
        "xtick.color": TEXT2, "ytick.color": TEXT2, "xtick.major.size": 0, "ytick.major.size": 0,
        "lines.linewidth": 2, "legend.frameon": False, "figure.facecolor": SURF, "axes.facecolor": SURF,
        "savefig.facecolor": SURF, "figure.dpi": 100,
    })

def finish(fig, ax, path, subtitle=None, source=None):
    import textwrap
    fh = fig.get_figheight()
    main = ax.get_title(loc="left")
    top = 1.0
    if main:
        ax.set_title("", loc="left")
        fig.suptitle(main, x=0.01, y=1 - 0.12 / fh, ha="left", va="top", fontsize=12, weight="bold", color=TEXT)
        top = 1 - 0.5 / fh
    if subtitle:
        lines = textwrap.wrap(subtitle, int(fig.get_figwidth() * 14.5))
        fig.text(0.01, top - 0.02 / fh, "\n".join(lines), ha="left", va="top", fontsize=8.8, color=TEXT2)
        top -= (0.1 + 0.17 * len(lines)) / fh
    bottom = footer(fig, source) if source else 0
    fig.tight_layout(rect=(0, bottom, 1, top))
    fig.savefig(path + ".png", dpi=200)
    fig.savefig(path + ".svg")
    plt.close(fig)


def footer(fig, text, width_chars=None):
    """Wrapped source footer; returns the bottom margin fraction to reserve."""
    import textwrap
    w = fig.get_figwidth()
    n = width_chars or int(w * 17)
    lines = textwrap.wrap(text, n)
    fig.text(0.01, 0.006, "\n".join(lines), color=TEXT2, fontsize=7, va="bottom")
    return min(0.03 + 0.11 * len(lines) / fig.get_figheight(), 0.2)
