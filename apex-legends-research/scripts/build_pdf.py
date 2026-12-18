#!/usr/bin/env python3
"""Build the publication PDF: canonical report + selected encyclopedia volumes -> pandoc HTML -> Chromium PDF.
Legend and weapon dossiers (65 files) stay as Markdown and are linked from the report; they are not in the PDF."""
import os, re, subprocess, sys, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = os.path.join(ROOT, 'report')
OUT = os.path.join(ROOT, 'report', 'APEX_LEGENDS_REPORT.pdf')
VOLS = ['seasons', 'maps', 'events', 'game_modes', 'patches', 'ranked_competitive', 'population', 'technical', 'equipment', 'game_states']
parts = [open(os.path.join(R, 'APEX_LEGENDS_REPORT.md'), encoding='utf-8').read()]
parts.append('\n\n<div class="pagebreak"></div>\n\n# Part II. Reference encyclopedia volumes\n\nThe volumes below are generated directly from the canonical database. Per-Legend (28) and per-weapon (37) dossiers are delivered as Markdown in `report/legends/` and `report/weapons/`.\n')
for v in VOLS:
    p = os.path.join(R, 'encyclopedia', v + '.md')
    if not os.path.exists(p): continue
    t = open(p, encoding='utf-8').read().replace('../../figures/', '../figures/')
    t = re.sub(r'^# ', '# Encyclopedia: ', t, count=1, flags=re.M)
    # demote nothing; keep one H1 per volume
    parts.append('\n\n<div class="pagebreak"></div>\n\n' + t)
md = os.path.join(R, '_pdf_source.md'); open(md, 'w', encoding='utf-8').write('\n'.join(parts))
css = os.path.join(ROOT, 'scripts', 'pdf.css')
html = os.path.join(R, '_pdf_source.html')
subprocess.run(['pandoc', md, '-f', 'gfm+raw_html', '-t', 'html5', '-s', '--toc', '--toc-depth=2', '--metadata', 'title=Apex Legends: The Definitive Historical Encyclopedia & Statistical Intelligence Database',
                '--metadata', 'subtitle=Launch (2019-02-04) to Season 31 "Cipher" · research as of 2026-12-18', '-c', css, '--embed-resources', '--resource-path', R, '-o', html], check=True)
js = r'''
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + process.argv[2], { waitUntil: 'load' });
  await p.pdf({ path: process.argv[3], format: 'A4', printBackground: true, margin: { top: '18mm', bottom: '18mm', left: '14mm', right: '14mm' },
    displayHeaderFooter: true, headerTemplate: '<div></div>',
    footerTemplate: '<div style="font-size:8px;color:#666;width:100%;text-align:center">Apex Legends Historical Encyclopedia · page <span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  await b.close();
})();'''
jp = os.path.join(ROOT, 'scripts', '_pdf_render.cjs'); open(jp, 'w').write(js)
subprocess.run(['node', jp, html, OUT], check=True)
print('pdf written', os.path.getsize(OUT))
