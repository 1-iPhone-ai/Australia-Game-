"""Render the canonical Markdown report to a publication-quality PDF.

pandoc (Markdown -> HTML with TOC, citations as links, figures) + institutional CSS,
then headless Chromium (Playwright) print-to-PDF with running header/footer.
Usage: python3 build_pdf.py <input.md> <output.pdf> [title]
"""
import os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CSS = os.path.join(HERE, "report.css")


def main(md, pdf, title="AI and the Future of Privacy", cover=None, toc="1"):
    md = os.path.abspath(md); pdf = os.path.abspath(pdf)
    html = pdf[:-4] + ".html"
    subprocess.run([
        "pandoc", md, "-o", html, "--standalone", *(["--toc", "--toc-depth=2"] if toc == "1" else []), "--embed-resources",
        *(["--include-before-body", os.path.abspath(cover)] if cover else []),
        "--css", CSS, "--metadata", f"title={title}", "--section-divs",
        "--resource-path", os.path.dirname(md), "-f", "markdown+pipe_tables+footnotes+raw_html+implicit_figures",
    ], check=True, cwd=os.path.dirname(md))
    js = f"""
const {{chromium}} = require('playwright');
(async () => {{
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://{html}', {{waitUntil: 'load'}});
  await p.pdf({{path: '{pdf}', format: 'A4', printBackground: true,
    margin: {{top: '18mm', bottom: '18mm', left: '16mm', right: '16mm'}},
    displayHeaderFooter: true,
    headerTemplate: '<div style="font-size:7px;color:#888;width:100%;padding:0 16mm;font-family:Helvetica"><span>{title} — Institutional Research Report · December 2026</span></div>',
    footerTemplate: '<div style="font-size:7px;color:#888;width:100%;padding:0 16mm;font-family:Helvetica;text-align:right">Page <span class=pageNumber></span> of <span class=totalPages></span></div>'}});
  await b.close();
}})();"""
    subprocess.run(["node", "-e", js], check=True)
    print("wrote", pdf)


if __name__ == "__main__":
    main(*sys.argv[1:])
