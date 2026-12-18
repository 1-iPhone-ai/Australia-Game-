"""Assemble report sections into the canonical Markdown report and build the PDF."""
import glob, os, re, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SEC = sorted(glob.glob(os.path.join(ROOT, "report", "sections", "*.md")))
MD = os.path.join(ROOT, "report", "nvidia_compute_ownership_report.md")
HTML = os.path.join(ROOT, "build", "report.html")
PDF = os.path.join(ROOT, "report", "nvidia_compute_ownership_report.pdf")

parts = [open(f, encoding="utf-8").read().strip() for f in SEC]
md = "\n\n".join(parts) + "\n"
open(MD, "w", encoding="utf-8").write(md)

# PDF variant: title page + TOC; body without the H1 title block (title page replaces it)
body = md.split("## Executive summary", 1)
front_note = body[0].split("> **How to read", 1)
labels_box = "> **How to read" + front_note[1] if len(front_note) > 1 else ""
pdf_md = "## Executive summary" + body[1]
pdf_md = pdf_md.replace("](../charts/", "](" + os.path.join(ROOT, "charts") + "/")
tmp = os.path.join(ROOT, "build", "report_pdf.md")
open(tmp, "w", encoding="utf-8").write(pdf_md)
title = """<div class="title-page"><h1>Nvidia: From Selling Compute to Owning Compute</h1>
<p class="subtitle">Recurring revenue, infrastructure ownership and economic value capture</p>
<div class="meta">Independent research report<br/>Information cutoff: 18 December 2026<br/>Historical scope: FY2015–FY2027 · Forecast horizon: 2027–2040<br/><br/>
Evidence labels: <span class="tag-fact">[Verified]</span> <span class="tag-rep">[Reported]</span> <span class="tag-inf">[Inference]</span> <span class="tag-est">[Estimate]</span> <span class="tag-spec">[Speculative]</span><br/><br/>
<span style="font-size:8.5pt">Verified: confirmed against a primary document. Reported: credible press or analyst reporting not confirmed against a primary document. Inference: our reasoning. Estimate: model or arithmetic output at stated assumptions. Speculative: forecast or scenario.</span><br/><br/>Model outputs are hypothetical and are not Nvidia guidance. Not investment advice.</div></div>"""
open(os.path.join(ROOT, "build", "title.html"), "w").write(title)
subprocess.run(["pandoc", tmp, "-f", "markdown-tex_math_dollars-tex_math_single_backslash+pipe_tables+implicit_figures", "-t", "html5", "--standalone", "--toc", "--toc-depth=2",
                "--metadata", "title=Nvidia: From Selling Compute to Owning Compute", "--metadata", "pagetitle=Nvidia compute ownership",
                "-B", os.path.join(ROOT, "build", "title.html"), "--css", os.path.join(ROOT, "build", "report.css"),
                "--embed-resources", "-o", HTML], check=True)
h = open(HTML, encoding="utf-8").read()
h = re.sub(r'<header id="title-block-header">.*?</header>', "", h, flags=re.S)
for lab, cls in (("Verified", "tag-fact"), ("Reported", "tag-rep"), ("Inference", "tag-inf"), ("Estimate", "tag-est"), ("Speculative", "tag-spec")):
    h = re.sub(r"\[(%s)([^\]<]{0,40})\]" % lab, r'<span class="%s">[\1\2]</span>' % cls, h)
open(HTML, "w", encoding="utf-8").write(h)
env = dict(os.environ, NODE_PATH=subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip())
subprocess.run(["node", os.path.join(ROOT, "build", "make_pdf.cjs"), HTML, PDF], check=True, env=env)
print("wrote", MD, PDF, len(md.split()), "words")
