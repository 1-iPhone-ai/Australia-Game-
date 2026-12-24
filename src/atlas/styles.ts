// <imports> written by `npm run imports`: do not edit this block
import { ATLAS_FONT, atlasVariables } from './theme';
// </imports>
// The Atlas stylesheet. Sizes, spacing and shadows are those of the approved concept (V12.0_UI_CONCEPTS.html, "Atlas").
// Colours and text sizes come from theme.ts. Every class starts with `atlas-`, so nothing here can touch another screen.

export const ATLAS_CSS = `
.atlas-frame{${atlasVariables()};container-type:inline-size;container-name:atlas;width:100%;color:var(--atlas-ink);font:400 var(--atlas-t-body)/1.5 ${ATLAS_FONT};-webkit-text-size-adjust:100%;text-align:left}
:where(.atlas-frame,.atlas-frame *,.atlas-frame *::before,.atlas-frame *::after){box-sizing:border-box}
:where(.atlas-frame) *{min-width:0}
:where(.atlas-frame) :is(h2,h3,h4,p,ul,ol,figure){margin:0;padding:0}
:where(.atlas-frame) :is(ul,ol){list-style:none}
:where(.atlas-frame) h3{font-size:var(--atlas-t-title);line-height:1.15;font-weight:800}
:where(.atlas-frame) h4{font-size:var(--atlas-t-body);line-height:1.25;font-weight:800}
:where(.atlas-frame) b{font-weight:700}
:where(.atlas-frame) small{font-size:var(--atlas-t-small)}
:where(.atlas-frame) button{font-family:inherit;font-size:inherit;line-height:inherit;letter-spacing:inherit;color:inherit;margin:0;cursor:pointer;touch-action:manipulation}
:where(.atlas-frame) button:disabled{opacity:.42;cursor:not-allowed}
.atlas-frame :focus-visible{outline:3px solid var(--atlas-glow);outline-offset:2px;box-shadow:0 0 0 5px var(--atlas-ink)}
.atlas-hidden{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.atlas{position:relative;height:var(--atlas-height,100dvh);min-height:560px;overflow:clip;background:linear-gradient(var(--atlas-sea-1),var(--atlas-sea-2))}
.atlas-map{position:absolute;inset:0 388px 0 0}
.atlas-map svg{display:block;width:100%;height:100%;overflow:visible}
.atlas-map text{font-family:${ATLAS_FONT};font-weight:800}
.atlas-place{cursor:pointer;outline:none}
.atlas-frame .atlas-map .atlas-place:focus-visible{outline:none!important;box-shadow:none!important}
.atlas-fill{transition:fill .45s ease}
.atlas-visitor{transition:transform .7s cubic-bezier(.3,.1,.2,1)}

.atlas-summary{position:absolute;left:18px;top:16px;display:flex;gap:22px;align-items:center;background:var(--atlas-surface);border-radius:14px;padding:9px 18px 8px;box-shadow:0 6px 22px #0004;font-variant-numeric:tabular-nums}
.atlas-summary span{font-size:var(--atlas-t-small);color:var(--atlas-ink-soft)}
.atlas-summary b{display:block;font-size:var(--atlas-t-title);line-height:1.1;font-weight:800}
.atlas-day>span{display:block}
.atlas-score{display:grid;grid-template-columns:auto 1fr;column-gap:8px;align-items:center}
.atlas-score i{grid-row:1/3;width:16px;height:16px;background:var(--atlas-you);border:2.5px solid var(--atlas-ink);rotate:45deg}
.atlas-score[data-tone=foe] i{background:var(--atlas-foe-ink);border-color:var(--atlas-foe-ink);border-radius:50%;rotate:0deg}
.atlas-outlook{display:grid;grid-template-columns:auto auto;gap:0 10px}
.atlas-outlook b{grid-row:1/3;grid-column:2}
.atlas-outlook .atlas-track{height:7px;width:86px;background:var(--atlas-you-track)}
.atlas-track{position:relative;display:block;height:12px;border-radius:6px;overflow:hidden}
.atlas-track i{display:block;height:100%;background:var(--atlas-you-ink);border-radius:0 4px 4px 0}

.atlas-strip{position:absolute;left:18px;top:88px;display:flex;gap:8px;align-items:stretch}
.atlas-segments{display:inline-flex;border-radius:9px;background:var(--atlas-chip);padding:3px;gap:2px}
.atlas-segments button{border:0;background:none;border-radius:7px;min-height:44px;padding:0 11px;font-weight:600;font-size:var(--atlas-t-small)}
.atlas-segments [aria-pressed=true]{background:var(--atlas-surface);box-shadow:0 1px 3px #0003}
.atlas-strip .atlas-segments{background:#ffffffe6;box-shadow:0 4px 14px #0003}
.atlas-strip .atlas-segments [aria-pressed=true]{background:var(--atlas-ink);color:var(--atlas-on-dark)}
.atlas-menu{display:grid;place-items:center;width:50px;min-height:50px;border:0;border-radius:9px;background:#ffffffe6;box-shadow:0 4px 14px #0003}
.atlas-menu svg{display:block;width:22px;height:22px}

.atlas-main,.atlas-plain,.atlas-dark{border:0;border-radius:10px;min-height:48px;padding:8px 18px;font-weight:800;font-size:var(--atlas-t-body);line-height:1.5}
.atlas-main{background:var(--atlas-you);color:var(--atlas-ink)}
.atlas-plain{background:none;box-shadow:inset 0 0 0 2px var(--atlas-ink)}
.atlas-dark{background:var(--atlas-ink);color:var(--atlas-on-dark)}
@media (hover:hover){.atlas-main:hover:enabled{background:var(--atlas-you-soft)}.atlas-plain:hover:enabled{background:#0b232714}.atlas-dark:hover:enabled{background:var(--atlas-ink-lift)}}

.atlas-sheet{position:absolute;right:16px;top:16px;bottom:16px;width:372px;background:var(--atlas-surface);border-radius:16px;box-shadow:0 10px 34px #0005;display:flex;flex-direction:column;overflow:hidden}
.atlas-tabs{display:flex;padding:8px 8px 0;gap:4px;border-bottom:1px solid var(--atlas-rule)}
.atlas-tabs button{flex:1;border:0;border-bottom:4px solid transparent;background:none;min-height:44px;padding:1px 6px;font-weight:700}
.atlas-tabs [aria-selected=true]{border-color:var(--atlas-you)}
.atlas-body{overflow:auto;flex:1;overscroll-behavior:contain;outline-offset:-3px}
.atlas-pad{padding:16px 18px 20px}
.atlas-pad>*+h4{margin-top:16px;margin-bottom:6px}
.atlas-card{display:block;width:100%;height:132px}
.atlas-sign{margin:-44px 14px 0;position:relative;background:var(--atlas-sign);color:var(--atlas-on-dark);border-radius:10px;padding:11px 14px 9px;box-shadow:inset 0 0 0 3px var(--atlas-sign),inset 0 0 0 5px var(--atlas-on-dark),0 4px 12px #0003}
.atlas-sign h3{font-size:var(--atlas-t-sign)}
.atlas-sign p{font-size:var(--atlas-t-line)}
.atlas-tug{display:flex;gap:2px;height:12px;margin:6px 0 4px}
.atlas-tug i:first-child{background:var(--atlas-you-ink);border-radius:6px 0 0 6px}
.atlas-tug i:last-child{background:var(--atlas-foe-ink);border-radius:0 6px 6px 0}
.atlas-even i:nth-child(n){background:var(--atlas-chip)}
.atlas-soft{color:var(--atlas-ink-soft)}
.atlas-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;margin:16px 0 4px}
.atlas-row:first-child{margin-top:0}
.atlas-site{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 12px;padding:10px 0;border-top:1px solid var(--atlas-rule);align-items:center}
.atlas-site-name{font-weight:600}
.atlas-site-odds{grid-column:1;height:8px;border-radius:4px;background:var(--atlas-you-track)}
.atlas-site-text{grid-column:1;font-size:var(--atlas-t-small);font-variant-numeric:tabular-nums}
.atlas-site button{grid-column:2;grid-row:1/4;border:0;border-radius:9px;background:var(--atlas-ink);color:var(--atlas-on-dark);font-weight:700;min-height:44px;padding:0 14px;font-size:var(--atlas-t-line)}
.atlas-site[data-state=you] .atlas-site-name,.atlas-site[data-state=foe] .atlas-site-name,.atlas-site[data-state=shut] .atlas-site-name{text-decoration:line-through;font-weight:400;color:var(--atlas-ink-faint)}
.atlas-site-by{font-size:var(--atlas-t-small);color:var(--atlas-ink-soft)}
.atlas-site-by::before{content:'';display:inline-block;width:9px;height:9px;margin:0 8px 0 1px;background:var(--atlas-you-ink);border-radius:1px;rotate:45deg}
.atlas-site[data-state=foe] .atlas-site-by::before{width:10px;height:10px;margin:0 7px 0 1px;background:var(--atlas-foe-ink);border-radius:50%;rotate:0deg}
.atlas-site[data-state=shut] .atlas-site-by::before{display:none}
.atlas-site[data-near=true]{background:var(--atlas-note);box-shadow:-8px 0 0 var(--atlas-note),8px 0 0 var(--atlas-note)}
.atlas-moves{display:grid;gap:8px;margin-top:14px}
.atlas-moves button{width:100%}
.atlas-more{border-top:1px solid var(--atlas-rule);margin-top:14px}
.atlas-more section{margin-bottom:18px}
.atlas-more section h4{margin-bottom:4px}
.atlas-more section>p{margin-bottom:6px;line-height:1.35}
.atlas-more>summary{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;font-weight:700;font-size:var(--atlas-t-line);cursor:pointer;list-style:none}
.atlas-more>summary::-webkit-details-marker{display:none}
.atlas-more>summary::after{content:'';width:9px;height:9px;border:solid var(--atlas-ink);border-width:0 2.5px 2.5px 0;rotate:45deg;translate:0 -3px;flex:none;margin-right:4px}
.atlas-more[open]>summary::after{rotate:225deg;translate:0 2px}
.atlas-more .atlas-more{margin-top:0}
.atlas-more .atlas-more>summary{font-weight:400}
.atlas-facts li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;align-items:center;padding:9px 0;border-top:1px solid var(--atlas-rule);font-size:var(--atlas-t-line)}
.atlas-facts li>span:nth-child(2){grid-column:1}
.atlas-facts li>button{grid-column:2;grid-row:1/3}
.atlas-facts button{border:0;border-radius:9px;background:var(--atlas-ink);color:var(--atlas-on-dark);font-weight:700;min-height:44px;padding:0 14px;font-size:var(--atlas-t-line)}

.atlas-reason{margin:6px 0 12px}
.atlas-choice{display:flex;flex-wrap:wrap;gap:8px}
.atlas-today{margin-top:16px;border-radius:12px;padding:12px 14px 4px;background:var(--atlas-note)}
.atlas-quote{margin-top:14px;color:var(--atlas-ink-soft);font-size:var(--atlas-t-line);line-height:1.4}
.atlas-today p{font-size:var(--atlas-t-line);line-height:1.4;margin:4px 0 8px}
.atlas-today li>span:first-child{font-weight:700}
.atlas-questions{display:flex;flex-wrap:wrap;gap:6px;margin:16px 0 0}
.atlas-questions button{border:0;background:var(--atlas-chip);border-radius:22px;min-height:44px;padding:4px 14px;font-size:var(--atlas-t-line);font-weight:600;text-align:left}
.atlas-questions [aria-pressed=true]{background:var(--atlas-ink);color:var(--atlas-on-dark)}
.atlas-ask{display:flex;gap:6px;margin-top:10px}
.atlas-ask input{flex:1;min-width:0;min-height:44px;border:1.5px solid var(--atlas-axis);border-radius:22px;padding:0 14px;background:var(--atlas-surface);color:inherit;font:inherit;font-size:var(--atlas-t-body)}
.atlas-ask input::placeholder{color:var(--atlas-ink-soft);opacity:1}
.atlas-ask button{border:0;border-radius:22px;background:var(--atlas-ink);color:var(--atlas-on-dark);font-weight:700;min-height:44px;padding:0 18px;font-size:var(--atlas-t-line)}
.atlas-answer{margin-top:14px;scroll-margin-block:12px}
.atlas-frame .atlas-sheet .atlas-answer:focus-visible{outline:none!important;box-shadow:none!important}
.atlas-answer .atlas-asked{color:inherit;font-weight:600;margin:0 0 4px}
.atlas-answer .atlas-asked::before{content:'“'}
.atlas-answer .atlas-asked::after{content:'”'}
.atlas-answer h4{margin-bottom:8px}
.atlas-answer p{font-size:var(--atlas-t-small);color:var(--atlas-ink-soft);margin-top:8px}
.atlas-answer .atlas-moves{margin-top:12px;justify-items:start}
.atlas-answer .atlas-moves button{width:auto}
.atlas-bars li,.atlas-odds li{display:grid;gap:10px;align-items:center;font-size:var(--atlas-t-small);padding:4px 0;font-variant-numeric:tabular-nums}
.atlas-bars li{grid-template-columns:minmax(0,10.5em) minmax(0,1fr) 4.6em}
.atlas-bars b{text-align:right}
.atlas-bars span:nth-child(2){position:relative;display:block;height:12px}
.atlas-bars span:nth-child(2)::before{content:'';position:absolute;left:50%;top:-4px;bottom:-4px;border-left:1.5px solid var(--atlas-axis)}
.atlas-bars i{position:absolute;top:0;bottom:0;left:50%;background:var(--atlas-you-ink);border-radius:0 4px 4px 0}
.atlas-bars i[data-sign=minus]{left:auto;right:50%;background:var(--atlas-foe-ink);border-radius:4px 0 0 4px}
.atlas-odds li{grid-template-columns:minmax(0,9.5em) minmax(0,1fr) auto}
.atlas-odds .atlas-track{background:var(--atlas-foe-track)}
.atlas-odds .atlas-track i{background:var(--atlas-foe-ink)}
.atlas-plans li{padding:9px 0;border-top:1px solid var(--atlas-rule);display:grid;grid-template-columns:1fr auto}
.atlas-plans em{font-style:normal;font-weight:700}
.atlas-plans small{grid-column:1/3;color:var(--atlas-ink-soft)}
.atlas-plans button{grid-column:1/3;justify-self:start;margin-top:8px}
.atlas-range{grid-column:1/3;position:relative;height:12px;margin:6px 0 4px}
.atlas-range i{position:absolute;top:2px;bottom:2px;background:var(--atlas-you-ink);opacity:.32;border-radius:4px}
.atlas-range u{position:absolute;top:0;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:var(--atlas-you-ink)}
.atlas-range s{position:absolute;top:-3px;bottom:-3px;border-left:1.5px solid var(--atlas-ink)}
.atlas-choices{display:grid;grid-template-columns:auto 1fr;gap:8px 12px;align-items:center;font-size:var(--atlas-t-line)}
.atlas-choices .atlas-segments{justify-self:start}
.atlas-log{font-size:var(--atlas-t-small);margin-bottom:8px;font-variant-numeric:tabular-nums}
.atlas-log li{padding:4px 0;border-top:1px solid var(--atlas-rule)}
.atlas-steps{margin-top:8px}
.atlas-steps li{display:grid;grid-template-columns:4.2em minmax(0,1fr) auto;gap:8px;padding:9px 0;border-top:1px solid var(--atlas-rule);font-size:var(--atlas-t-line)}
.atlas-steps span,.atlas-steps small{color:var(--atlas-ink-soft);font-size:var(--atlas-t-small)}
.atlas-chart svg{display:block;width:100%;height:auto;touch-action:pan-y}
.atlas-chart text{font-size:var(--atlas-t-tiny);fill:var(--atlas-ink-soft);font-variant-numeric:tabular-nums}
.atlas-chart figcaption{font-size:var(--atlas-t-small);color:var(--atlas-ink-soft);min-height:3em;margin:4px 0 14px}

.atlas-dock{position:absolute;left:18px;bottom:18px;display:flex;gap:12px;align-items:center;background:var(--atlas-surface);border-radius:16px;padding:10px 10px 10px 18px;box-shadow:0 8px 26px #0005}
.atlas-pips{display:inline-flex;gap:5px;vertical-align:middle}
.atlas-pips i{width:13px;height:13px;border-radius:50%;box-shadow:inset 0 0 0 2.5px currentColor}
.atlas-pips i[data-on=true]{background:currentColor}
.atlas-go{display:grid;text-align:left;line-height:1.15;padding-block:9px}
.atlas-go small{font-weight:600}
.atlas-status{font-weight:700;padding-inline:4px}
.atlas-brief{position:absolute;left:18px;bottom:104px;width:min(380px,calc(100% - 36px));background:var(--atlas-surface);border-radius:16px;padding:18px 20px;box-shadow:0 10px 30px #0006}
.atlas-brief li{padding:6px 0;border-top:1px solid var(--atlas-rule);font-size:var(--atlas-t-line)}
.atlas-brief ul{margin:10px 0 14px}
.atlas-news{position:absolute;left:18px;bottom:104px;max-width:min(380px,calc(100% - 36px));z-index:2;pointer-events:none}
.atlas-notice{display:block;pointer-events:auto;text-align:left;border:0;border-left:6px solid var(--atlas-you);border-radius:10px;background:var(--atlas-surface);padding:10px 16px 10px 12px;font-size:var(--atlas-t-line);font-weight:600;line-height:1.35;box-shadow:0 8px 26px #0005}
.atlas-notice[data-tone=bad]{border-left-color:var(--atlas-foe-ink)}
.atlas-brief+.atlas-news{display:none}
.atlas-menu-card ul{margin:14px 0 16px;text-align:left}
.atlas-menu-card li button{display:grid;width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--atlas-rule);min-height:48px;padding:8px 4px;align-content:center;line-height:1.25}
.atlas-menu-card li b{margin:0;font-size:var(--atlas-t-body);line-height:1.25;animation:none}
.atlas-menu-card li small{color:var(--atlas-ink-soft)}
@media (hover:hover){.atlas-menu-card li button:hover:enabled{background:var(--atlas-note)}}
.atlas-reveal{position:absolute;inset:0;display:grid;place-items:center;background:var(--atlas-shade)}
.atlas-reveal>div{background:var(--atlas-surface);border-radius:16px;padding:24px 26px;width:min(420px,90%);text-align:center}
.atlas-wheel{position:relative;height:30px;border-radius:8px;background:var(--atlas-foe-wheel);margin:18px 0 6px}
.atlas-wheel i{position:absolute;inset:0 auto 0 0;background:var(--atlas-you);border-radius:8px 0 0 8px}
.atlas-wheel u{position:absolute;top:-8px;bottom:-8px;width:6px;margin-left:-3px;background:var(--atlas-ink);border-radius:3px;animation:atlas-roll 1s cubic-bezier(.12,.8,.2,1)}
.atlas-reveal p{display:flex;justify-content:space-between;font-size:var(--atlas-t-small)}
.atlas-reveal b{display:block;font-size:var(--atlas-t-result);line-height:1.1;font-weight:800;margin-top:10px;animation:atlas-show 1.05s step-end}
@keyframes atlas-roll{from{left:0}}
@keyframes atlas-show{from{opacity:0}}
.atlas-summary,.atlas-strip,.atlas-sheet,.atlas-dock{z-index:1}
.atlas-brief{z-index:2}
.atlas-reveal{z-index:3}
.atlas-reveal>.atlas-menu-card{max-height:calc(100% - 24px);overflow:auto;text-align:center}

@container atlas (max-width:1080px){.atlas-sheet{width:330px}.atlas-map{right:346px}}
@container atlas (max-width:979px){
.atlas{height:auto;min-height:0;display:flex;flex-direction:column;overflow:visible}
.atlas-map{position:relative;inset:auto;aspect-ratio:1.08;max-height:62vh;width:100%;overflow:hidden}
.atlas-summary{position:static;border-radius:0;box-shadow:none;gap:10px;padding:10px 12px;padding-top:max(10px,env(safe-area-inset-top));justify-content:space-between}
.atlas-summary b{font-size:var(--atlas-t-body);line-height:18.7px;white-space:nowrap}
.atlas-summary span{font-size:var(--atlas-t-tiny)}
.atlas-season{display:none}
.atlas-score i{width:13px;height:13px}
.atlas-outlook{gap:0 7px}
.atlas-outlook>span:first-child{white-space:nowrap}
.atlas-outlook .atlas-track{width:auto}
.atlas-strip{position:relative;inset:auto;justify-content:center;background:var(--atlas-ink);color:var(--atlas-on-dark);padding:4px}
.atlas-strip .atlas-segments{background:none;box-shadow:none;border-radius:0;padding:0}
.atlas-strip .atlas-segments [aria-pressed=true]{background:var(--atlas-surface);color:var(--atlas-ink);box-shadow:0 1px 3px #0003}
.atlas-menu{position:absolute;right:max(4px,env(safe-area-inset-right));top:4px;width:44px;min-height:44px;background:none;box-shadow:none;color:var(--atlas-on-dark)}
.atlas-sheet{position:static;width:auto;border-radius:0;box-shadow:none;overflow:visible}
.atlas-body{overflow:visible}
.atlas-dock{position:sticky;left:0;bottom:0;border-radius:0;padding:10px 14px;padding-bottom:max(10px,env(safe-area-inset-bottom));gap:10px;box-shadow:0 -4px 16px #0003}
.atlas-dock .atlas-go{flex:1;padding-inline:12px}
.atlas-dock .atlas-dark{padding-inline:12px}
.atlas-dock[data-days=true] button{flex:1;padding-inline:8px}
.atlas-dock[data-days=true] .atlas-status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.atlas-status{flex:1}
.atlas-brief{position:static;width:auto;border-radius:0;box-shadow:none;background:var(--atlas-note)}
.atlas-news{position:sticky;left:auto;bottom:calc(84px + env(safe-area-inset-bottom));order:9;height:0;max-width:none;display:grid;align-content:end;padding-inline:12px}
.atlas-dock{order:10}
.atlas-reveal{position:fixed}
}
@container atlas (max-width:459px){.atlas-summary[data-tight=true] .atlas-outlook{display:block;text-align:right}.atlas-summary[data-tight=true] .atlas-outlook .atlas-track{display:none}}
@container atlas (max-width:374px){.atlas-summary{gap:6px;padding-inline:10px}.atlas-score{column-gap:6px}.atlas-outlook{display:block;text-align:right}.atlas-outlook .atlas-track{display:none}.atlas-segments button{padding-inline:9px}.atlas-dock{padding-inline:10px;gap:8px}.atlas-pips{gap:3px}.atlas-pips i{width:11px;height:11px}.atlas-strip{justify-content:flex-start;padding-right:50px}.atlas-dock[data-days=true] button{padding-inline:2px;white-space:nowrap}}
@container atlas (max-width:979px){.atlas-sheet :is(button,summary,.atlas-answer){scroll-margin-block:16px 104px}}
@media (max-height:520px){@container atlas (min-width:600px) and (max-width:979px){
.atlas{display:grid;grid-template-columns:minmax(0,1fr) clamp(280px,39%,340px);grid-template-rows:auto auto minmax(0,1fr) auto;height:var(--atlas-height,100dvh);overflow:clip}
.atlas-summary{grid-area:1/1;gap:8px;padding-block:6px}
.atlas-outlook{display:block;text-align:right}
.atlas-outlook .atlas-track{display:none}
.atlas-strip{grid-area:2/1}
.atlas-map{grid-area:3/1/5/2;aspect-ratio:auto;max-height:none;height:auto;min-height:0}
.atlas-map svg{position:absolute;inset:0}
.atlas-sheet{grid-area:1/2/4/3;min-height:0;overflow:hidden}
.atlas-body{overflow:auto}
.atlas-card{height:84px}
.atlas-dock{grid-area:4/2;position:static;padding:8px 10px;gap:8px}
.atlas-pips{gap:3px}
.atlas-pips i{width:11px;height:11px}
.atlas-go span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.atlas-brief{position:absolute;left:8px;bottom:8px;width:min(340px,58%);max-height:calc(100% - 16px);overflow:auto;border-radius:14px;box-shadow:0 10px 30px #0006}
.atlas-sheet :is(button,summary,.atlas-answer){scroll-margin-block:12px}
}}
.atlas-frame[data-calm=true] *{transition:none!important;animation:none!important}
@media (prefers-reduced-motion:reduce){.atlas-frame *{transition:none!important;animation:none!important}}
`;
