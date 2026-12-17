"""Shared chart style: validated reference palette (dataviz skill), thin marks,
recessive hairline grid, text in text inks. Gemini-inspired accents live only in
report chrome, never in data encoding."""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager

SURFACE = "#ffffff"
TEXT = "#191919"
TEXT2 = "#666666"
GRID = "#e6e6e6"
SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"]
# Fixed entity -> slot mapping (colour follows entity, never rank)
ENTITY = {"Google": SERIES[0], "OpenAI": SERIES[1], "Anthropic": SERIES[2], "xAI": SERIES[3],
          "Meta": SERIES[4], "DeepSeek": SERIES[5], "Other": "#9c9c9c"}
SEQ = ["#cce3fd", "#9dc8f7", "#6aabf1", "#338ced", "#2370cd", "#1757ac", "#0e3d7e"]
NEUTRAL = "#b8b8b8"
STATUS = {"observed": TEXT, "estimate": "#9c9c9c"}

def setup():
    fam = "DejaVu Sans"
    for f in ["Inter", "Roboto", "Google Sans", "Open Sans", "Liberation Sans"]:
        if any(f.lower() in x.name.lower() for x in font_manager.fontManager.ttflist):
            fam = f; break
    plt.rcParams.update({
        "font.family": fam, "font.size": 10.5,
        "axes.edgecolor": GRID, "axes.linewidth": 0.8, "axes.labelcolor": TEXT2,
        "axes.titlesize": 13, "axes.titleweight": "bold", "axes.titlecolor": TEXT,
        "axes.titlelocation": "left", "axes.titlepad": 24,
        "axes.spines.top": False, "axes.spines.right": False,
        "axes.grid": True, "grid.color": GRID, "grid.linewidth": 0.6, "grid.linestyle": "-",
        "axes.axisbelow": True,
        "xtick.color": TEXT2, "ytick.color": TEXT2, "xtick.labelsize": 9.5, "ytick.labelsize": 9.5,
        "xtick.major.size": 0, "ytick.major.size": 0,
        "legend.frameon": False, "legend.fontsize": 9.5,
        "figure.facecolor": SURFACE, "axes.facecolor": SURFACE,
        "savefig.facecolor": SURFACE, "savefig.bbox": "tight", "savefig.pad_inches": 0.25,
        "svg.fonttype": "none", "lines.linewidth": 2, "text.parse_math": False,
    })
    return fam

def subtitle(ax, text):
    ax.text(0, 1.02, text, transform=ax.transAxes, fontsize=8.5, color=TEXT2, va="bottom")

def source(fig, text):
    fig.text(0.01, -0.02, text, fontsize=7, color=TEXT2, ha="left", va="top", wrap=True)

def save(fig, name, outdir):
    fig.savefig(f"{outdir}/{name}.svg")
    fig.savefig(f"{outdir}/{name}.png", dpi=220)
    plt.close(fig)
