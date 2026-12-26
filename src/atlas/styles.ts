// <imports> written by `npm run imports`: do not edit this block
import { ATLAS_FONT, atlasVariables } from './theme';
// </imports>
// The Atlas stylesheet. Sizes, spacing and shadows are those of the approved concept (V12.0_UI_CONCEPTS.html, "Atlas").
// Colours and text sizes come from theme.ts. Every class starts with `atlas-`, so nothing here can touch another screen.
// Large text needs room as a small screen does: what depends on it is measured in `em` of the frame (16 pixels times the reader's
// text size) or grows with `--atlas-text`, so that the arrangement for less room comes as soon as the text asks for it.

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
@media (hover:none){.atlas-frame button:disabled[title]{pointer-events:none}}
.atlas-window-news{padding-inline:20px}
.atlas-window-news .atlas-notice{margin-block:0 12px;background:var(--atlas-note);box-shadow:none}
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

.atlas-summary{position:absolute;left:18px;top:16px;display:flex;gap:22px;align-items:center;background:var(--atlas-surface);border-radius:14px;padding:9px 18px 8px;box-shadow:0 6px 22px var(--atlas-cast-2);font-variant-numeric:tabular-nums}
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

.atlas-strip{position:absolute;left:18px;top:calc(45px + 43px*var(--atlas-text,1));display:flex;gap:8px;align-items:stretch}
.atlas-segments{display:inline-flex;border-radius:9px;background:var(--atlas-chip);padding:3px;gap:2px}
.atlas-segments button{border:0;background:none;border-radius:7px;min-height:44px;min-width:44px;padding:0 11px;font-weight:600;font-size:var(--atlas-t-small)}
.atlas-segments [aria-pressed=true]{background:var(--atlas-surface);box-shadow:0 1px 3px var(--atlas-cast-1)}
.atlas-strip .atlas-segments{background:var(--atlas-glass);box-shadow:0 4px 14px var(--atlas-cast-1)}
.atlas-strip .atlas-segments [aria-pressed=true]{background:var(--atlas-ink);color:var(--atlas-on-dark)}
.atlas-menu{display:grid;place-items:center;width:50px;min-height:50px;border:0;border-radius:9px;background:var(--atlas-glass);box-shadow:0 4px 14px var(--atlas-cast-1)}
.atlas-menu svg{display:block;width:22px;height:22px}
.atlas-legend{position:absolute;left:0;top:calc(100% + 8px);width:max-content;max-width:min(400px,calc(100cqw - 470px))}
.atlas-legend p{display:flex;align-items:center;gap:6px;padding:2px 2px 2px 14px;border-radius:9px;background:var(--atlas-glass);box-shadow:0 4px 14px var(--atlas-cast-1);font-size:var(--atlas-t-small);line-height:1.35}
.atlas-legend button{flex:none;display:grid;place-items:center;width:44px;height:44px;border:0;background:none;border-radius:9px}
.atlas-legend svg{display:block;width:18px;height:18px}

.atlas-main,.atlas-plain,.atlas-dark{border:0;border-radius:10px;min-height:48px;padding:8px 18px;font-weight:800;font-size:var(--atlas-t-body);line-height:1.5}
.atlas-main{background:var(--atlas-you);color:var(--atlas-ink)}
.atlas-plain{background:none;box-shadow:inset 0 0 0 2px var(--atlas-ink)}
.atlas-dark{background:var(--atlas-ink);color:var(--atlas-on-dark)}
@media (hover:hover){.atlas-main:hover:enabled{background:var(--atlas-you-soft)}.atlas-plain:hover:enabled{background:var(--atlas-touch)}.atlas-dark:hover:enabled{background:var(--atlas-ink-lift)}}

.atlas-sheet{container-type:inline-size;container-name:sheet;position:absolute;right:16px;top:16px;bottom:16px;width:372px;background:var(--atlas-surface);border-radius:16px;box-shadow:0 10px 34px var(--atlas-cast-3);display:flex;flex-direction:column;overflow:hidden}
.atlas-tabs{display:flex;padding:8px 8px 0;gap:4px;border-bottom:1px solid var(--atlas-rule)}
.atlas-tabs button{flex:1;border:0;border-bottom:4px solid transparent;background:none;min-height:44px;padding:1px 6px;font-weight:700}
.atlas-tabs [aria-selected=true]{border-color:var(--atlas-you)}
.atlas-fresh{display:grid;gap:6px;justify-items:start;margin:0 0 6px;padding:12px 14px 14px;border-radius:9px;background:var(--atlas-note)}
.atlas-fresh h3{margin:0;font-size:var(--atlas-t-body)}
.atlas-fresh p{margin:0 0 4px;font-size:var(--atlas-t-small);line-height:1.4}
.atlas-lesson{flex:none;background:var(--atlas-note);padding:11px 18px 12px;border-bottom:1px solid var(--atlas-rule);font-size:var(--atlas-t-small);line-height:1.4}
.atlas-lesson b{font-size:var(--atlas-t-line)}
.atlas-goal{display:flex;align-items:center;gap:12px;font-weight:600}
.atlas-lesson>div:not(:empty)+.atlas-goal{margin-top:7px}
.atlas-goal .atlas-track{flex:1;height:7px;background:var(--atlas-you-track)}
[data-point=try] .atlas-site button:enabled,[data-point=end] .atlas-dock>.atlas-dark,[data-point=go] .atlas-moves [data-move^=travel],[data-point=sell] .atlas-moves [data-move^=sell]{box-shadow:0 0 0 4px var(--atlas-you);animation:atlas-ring 1.6s ease-in-out 3}
[data-point=rival] .atlas-strip .atlas-segments button:nth-child(3),[data-point=ask] .atlas-tabs button:nth-child(2),[data-point=plan] .atlas-tabs button:nth-child(3){box-shadow:inset 0 0 0 3px var(--atlas-you);border-radius:9px;animation:atlas-ring-in 1.6s ease-in-out 3}
.atlas-body{overflow:auto;flex:1;overscroll-behavior:contain;outline-offset:-3px}
.atlas-pad{padding:16px 18px 20px}
.atlas-pad>*+h4{margin-top:16px;margin-bottom:6px}
.atlas-pad>h3+p:not(.atlas-reason){margin:6px 0}
.atlas-card{display:block;width:100%;height:132px}
.atlas-sign{margin:-44px 14px 0;position:relative;background:var(--atlas-sign);color:var(--atlas-on-dark);border-radius:10px;padding:11px 14px 9px;box-shadow:inset 0 0 0 3px var(--atlas-sign),inset 0 0 0 5px var(--atlas-on-dark),0 4px 12px var(--atlas-cast-1)}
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
.atlas-frame .atlas-site:focus-visible{outline:none;box-shadow:0 0 0 4px var(--atlas-note),0 0 0 7px var(--atlas-ink)}
.atlas-answer .atlas-asked{color:inherit;font-weight:600;margin:0 0 4px}
.atlas-answer .atlas-asked::before{content:'“'}
.atlas-answer .atlas-asked::after{content:'”'}
.atlas-answer h4{margin-bottom:8px}
.atlas-answer :is(p:not(.atlas-asked),ul,ol,div)+h4{margin-top:18px}
.atlas-answer p{font-size:var(--atlas-t-small);color:var(--atlas-ink-soft);margin-top:8px}
.atlas-answer .atlas-moves{margin-top:12px;justify-items:start}
.atlas-answer .atlas-moves button{width:auto}
.atlas-answer .atlas-moves+ul{margin-top:12px}
.atlas-bars li,.atlas-odds li{display:grid;gap:10px;align-items:center;font-size:var(--atlas-t-small);padding:4px 0;font-variant-numeric:tabular-nums}
.atlas-bars li{grid-template-columns:minmax(0,10.5em) minmax(0,1fr) 4.6em}
.atlas-bars[data-long=true] li{grid-template-columns:minmax(0,10em) minmax(0,1fr) 5.4em}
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
.atlas-choices .atlas-segments{justify-self:start;max-width:100%;flex-wrap:wrap}
.atlas-log{font-size:var(--atlas-t-small);margin-bottom:8px;font-variant-numeric:tabular-nums}
.atlas-log li{padding:4px 0;border-top:1px solid var(--atlas-rule)}
.atlas-more>.atlas-moves:has(>:nth-child(5)){grid-template-columns:1fr 1fr}
.atlas-more>.atlas-moves:has(>:nth-child(5))>button{padding-inline:6px}
.atlas-steps{margin-top:8px}
.atlas-steps+p{margin-top:6px}
.atlas-steps li{display:grid;grid-template-columns:4.2em minmax(0,1fr) auto;gap:8px;padding:9px 0;border-top:1px solid var(--atlas-rule);font-size:var(--atlas-t-line)}
.atlas-steps span,.atlas-steps small{color:var(--atlas-ink-soft);font-size:var(--atlas-t-small)}
.atlas-chart svg{display:block;width:100%;height:auto;touch-action:pan-y}
.atlas-chart text{font-size:var(--atlas-t-tiny);fill:var(--atlas-ink-soft);font-variant-numeric:tabular-nums}
.atlas-chart figcaption{font-size:var(--atlas-t-small);color:var(--atlas-ink-soft);min-height:3em;margin:4px 0 14px}

.atlas-dock{position:absolute;left:18px;bottom:18px;max-width:calc(100% - 406px);display:flex;gap:12px;align-items:center;background:var(--atlas-surface);border-radius:16px;padding:10px 10px 10px 18px;box-shadow:0 8px 26px var(--atlas-cast-3)}
.atlas-pips{display:inline-flex;gap:5px;vertical-align:middle}
.atlas-pips i{width:13px;height:13px;border-radius:50%;box-shadow:inset 0 0 0 2.5px currentColor}
.atlas-pips i[data-on=true]{background:currentColor}
.atlas-go{display:grid;align-content:center;text-align:left;line-height:1.15;padding-block:9px}
.atlas-go small{font-weight:600}
.atlas-status{font-weight:700;padding-inline:4px}
.atlas-brief{position:absolute;left:18px;bottom:calc(69.5px + 34.5px*var(--atlas-text,1));width:min(380px,calc(100% - 36px));max-height:calc(100% - 174.5px - 77.5px*var(--atlas-text,1));display:flex;flex-direction:column;align-items:flex-start;background:var(--atlas-surface);border-radius:16px;padding:18px 20px;box-shadow:0 10px 30px var(--atlas-cast-4)}
.atlas-brief li{padding:6px 0;border-top:1px solid var(--atlas-rule);font-size:var(--atlas-t-line)}
.atlas-brief ul{align-self:stretch;min-height:0;overflow:auto;margin:10px -4px 14px;padding:0 4px}
.atlas-brief:has(li:nth-child(6)){width:min(400px,calc(100% - 36px));padding-block:16px}
.atlas-brief:has(li:nth-child(6)) li{padding:5px 0}
.atlas-hint{display:flex;align-items:center;gap:12px;font-weight:600}
.atlas-hint span{flex:1}
.atlas-hint button{flex:none;max-width:46%}
.atlas-foot{display:contents}
.atlas-news{position:absolute;left:18px;bottom:calc(69.5px + 34.5px*var(--atlas-text,1));max-width:min(380px,calc(100% - 36px));z-index:2;pointer-events:none}
.atlas-notice{display:block;pointer-events:auto;text-align:left;border:0;border-left:6px solid var(--atlas-you);border-radius:10px;background:var(--atlas-surface);padding:10px 16px 10px 12px;font-size:var(--atlas-t-line);font-weight:600;line-height:1.35;box-shadow:0 8px 26px var(--atlas-cast-3)}
.atlas-notice[data-tone=bad]{border-left-color:var(--atlas-foe-ink)}
.atlas:has(>.atlas-brief) .atlas-news{display:none}
.atlas-menu-card ul{margin:14px 0 16px;text-align:left;min-height:0;overflow:auto;overscroll-behavior:contain}
.atlas-menu-card li button{display:grid;width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--atlas-rule);min-height:48px;padding:8px 4px;align-content:center;line-height:1.25}
.atlas-menu-card li b{margin:0;font-size:var(--atlas-t-body);line-height:1.25;animation:none}
.atlas-menu-card li small{color:var(--atlas-ink-soft)}
@media (hover:hover){.atlas-menu-card li button:hover:enabled{background:var(--atlas-note)}}
.atlas-reveal{position:absolute;inset:0;display:grid;grid-template-rows:minmax(0,1fr);place-items:center;background:var(--atlas-shade)}
.atlas-reveal>div{background:var(--atlas-surface);border-radius:16px;padding:24px 26px;width:min(420px,90%);text-align:center}
.atlas-wheel{position:relative;height:30px;border-radius:8px;background:var(--atlas-foe-wheel);margin:18px 0 6px}
.atlas-wheel i{position:absolute;inset:0 auto 0 0;background:var(--atlas-you);border-radius:8px 0 0 8px}
.atlas-wheel u{position:absolute;top:-8px;bottom:-8px;width:6px;margin-left:-3px;background:var(--atlas-ink);border-radius:3px;animation:atlas-roll 1s cubic-bezier(.12,.8,.2,1)}
.atlas-reveal p{display:flex;justify-content:space-between;font-size:var(--atlas-t-small)}
.atlas-reveal b{display:block;font-size:var(--atlas-t-result);line-height:1.1;font-weight:800;margin-top:10px;animation:atlas-show 1.05s step-end}
@keyframes atlas-roll{from{left:0}}
@keyframes atlas-ring{50%{box-shadow:0 0 0 1px var(--atlas-you)}}
@keyframes atlas-ring-in{50%{box-shadow:inset 0 0 0 1px var(--atlas-you)}}
@keyframes atlas-show{from{opacity:0}}
.atlas-summary,.atlas-strip,.atlas-sheet,.atlas-dock{z-index:1}
.atlas-brief{z-index:2}
.atlas-reveal{z-index:3}
.atlas-reveal>.atlas-menu-card{display:flex;flex-direction:column;max-height:calc(100% - 24px);text-align:center}
.atlas-menu-card>.atlas-plain{align-self:center;flex:none}

.atlas-over{position:fixed;inset:0}
.atlas-shade{position:absolute;inset:0;z-index:4;display:grid;place-items:center;padding:16px;background:var(--atlas-shade)}
.atlas-window{display:flex;flex-direction:column;width:min(620px,100%);max-height:100%;overflow:hidden;background:var(--atlas-surface);border-radius:16px;box-shadow:0 10px 34px var(--atlas-cast-3)}
.atlas-window[data-wide=true]{width:min(920px,100%)}
.atlas-frame .atlas-window:focus-visible{outline:none;box-shadow:0 10px 34px var(--atlas-cast-3)}
.atlas-window>header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 8px 8px 20px;border-bottom:1px solid var(--atlas-rule)}
.atlas-window h2,.atlas-setup h2{font-size:var(--atlas-t-sign);line-height:1.15;font-weight:800}
.atlas-window>header .atlas-menu{position:static;flex:none;width:44px;min-height:44px;background:none;box-shadow:none;color:inherit}
.atlas-window-body{flex:1;overflow:auto;overscroll-behavior:contain;padding:14px 20px 20px}
.atlas-window-head{padding:12px 20px 0}
.atlas-window-head .atlas-tabs{padding:8px 0 0;overflow-x:auto;scrollbar-width:none}
.atlas-window-head .atlas-tabs button{flex:1 0 auto}
.atlas-window-head:not(:has(.atlas-tabs)){padding-bottom:12px;border-bottom:1px solid var(--atlas-rule)}
.atlas-found li{padding:9px 12px;border-radius:9px;cursor:pointer}
.atlas-found b{display:block;font-size:var(--atlas-t-body);line-height:1.25}
.atlas-found small{display:block;color:var(--atlas-ink-soft);font-size:var(--atlas-t-small);line-height:1.35}
.atlas-found [aria-selected=true]{background:var(--atlas-touch);box-shadow:inset 3px 0 0 var(--atlas-you)}
.atlas-found [aria-disabled=true]{cursor:default}
.atlas-found [aria-disabled=true] b{color:var(--atlas-ink-soft);font-weight:600}
.atlas-list h3{margin-top:14px;font-size:var(--atlas-t-body);font-weight:800}
.atlas-list .atlas-note:empty{display:none}
.atlas-list .atlas-note+section .atlas-field:first-child{border-top:0}
.atlas-window>footer{display:flex;flex-wrap:wrap;gap:8px;padding:12px 20px;border-top:1px solid var(--atlas-rule)}.atlas-window>footer small{display:block;font-weight:400}
.atlas-window[data-asks=true]{width:min(460px,100%)}
.atlas-lane{position:fixed;left:18px;top:calc(105px + 43px*var(--atlas-text,1));width:min(520px,calc(100vw - 36px));display:grid;justify-items:start;gap:8px;pointer-events:none}
@media (max-width:979px){.atlas-lane{left:12px;top:max(8px,env(safe-area-inset-top));width:calc(100vw - 24px)}}
.atlas-lane .atlas-notice{display:flex;align-items:center;gap:8px;max-width:520px;padding-block:4px;padding-right:4px}
.atlas-lane button{flex:none;width:44px;height:44px;margin-left:auto;border:0;border-radius:9px;background:none;padding:11px}
.atlas-page>section+section{margin-top:18px}
.atlas-page h3{margin-bottom:4px;font-size:var(--atlas-t-body);font-weight:800}
.atlas-page p{line-height:1.45}
.atlas-page p+p,.atlas-page p+.atlas-facts{margin-top:8px}
.atlas-page p+.atlas-field{margin-top:14px}
.atlas-page>section>.atlas-field:first-child{border-top:0}
.atlas-page>.atlas-more:first-child,.atlas-page h3+.atlas-field,.atlas-page h3+.atlas-facts>li:first-child,.atlas-page section>.atlas-facts:first-child>li:first-child,.atlas-page h3+:is(.atlas-log,.atlas-events)>li:first-child{border-top:0}
.atlas-page>.atlas-more:first-child,.atlas-page>.atlas-more+.atlas-more{margin-top:0}
.atlas-page>.atlas-more>summary+*{margin-bottom:12px}
.atlas-page .atlas-log{font-size:var(--atlas-t-line);line-height:1.4}
.atlas-page .atlas-log li{padding:7px 0}
.atlas-page [data-alert=true]>p{padding:10px 14px;border-left:5px solid var(--atlas-foe-ink);border-radius:8px;background:var(--atlas-note);font-weight:600}
.atlas-events{font-size:var(--atlas-t-line);line-height:1.4;font-variant-numeric:tabular-nums}
.atlas-events li{position:relative;padding:7px 0 7px 24px;border-top:1px solid var(--atlas-rule)}
.atlas-events li::before{content:'';position:absolute;left:4px;top:13px;width:8px;height:8px}
.atlas-events li[data-tone=you]::before{rotate:45deg;background:var(--atlas-you);box-shadow:0 0 0 1.5px var(--atlas-ink)}
.atlas-events li[data-tone=foe]::before{border-radius:50%;background:var(--atlas-foe-ink)}
.atlas-events button{display:block;width:calc(100% + 24px);margin:-7px 0 -7px -24px;padding:12px 0 12px 24px;border:0;background:none;text-align:left;line-height:1.4}
.atlas-events+.atlas-events{color:var(--atlas-ink-soft)}
@media (hover:hover){.atlas-events button:hover{background:var(--atlas-note)}}
.atlas-keys{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:0 24px;font-size:var(--atlas-t-line)}
.atlas-keys>div{display:flex;align-items:center;gap:12px;min-height:44px;border-top:1px solid var(--atlas-rule)}
.atlas-keys dt{flex:0 0 calc(92px*var(--atlas-text,1))}
.atlas-keys kbd{display:inline-block;min-width:32px;padding:3px 8px;border-radius:7px;box-shadow:inset 0 0 0 1.5px var(--atlas-axis);font:inherit;font-weight:700;font-size:var(--atlas-t-small);text-align:center;white-space:nowrap}

.atlas-field{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,auto);gap:6px 16px;align-items:center;padding:10px 0;border-top:1px solid var(--atlas-rule);font-size:var(--atlas-t-line)}
.atlas-field b,.atlas-field small{display:block}
.atlas-field small,.atlas-pick small,.atlas-note{color:var(--atlas-ink-soft);font-size:var(--atlas-t-small);line-height:1.35}
.atlas-field[data-off=true]>*:not(span){opacity:.42}
.atlas-field .atlas-why,.atlas-pick .atlas-why{color:var(--atlas-foe-ink);font-weight:600}
.atlas-field:has(>select){display:flex;flex-wrap:wrap}
.atlas-field:has(>select)>span{flex:1 1 200px}
.atlas-field>button{border:0;border-radius:9px;background:var(--atlas-ink);color:var(--atlas-on-dark);font-weight:700;min-height:44px;padding:0 14px;font-size:var(--atlas-t-line)}
.atlas-field>.atlas-segments{grid-column:1/3;justify-self:start;max-width:100%;flex-wrap:wrap}
.atlas-seek{width:100%}
.atlas-seek::placeholder{color:var(--atlas-ink-soft);opacity:1}
.atlas-seek::-webkit-search-cancel-button{filter:grayscale(1);cursor:pointer}
.atlas-field select,.atlas-words input,.atlas-seek{min-height:44px;max-width:100%;border:1.5px solid var(--atlas-ink-faint);border-radius:9px;padding:0 12px;background:var(--atlas-surface);color:inherit;font:inherit;font-size:var(--atlas-t-body)}
.atlas-words input{grid-column:1/3;width:100%}
.atlas-words input::placeholder{color:var(--atlas-ink-soft);opacity:1}
.atlas-slide strong{font-weight:700;font-variant-numeric:tabular-nums}
.atlas-slide input{grid-column:1/3;width:100%;height:44px;margin:0;accent-color:var(--atlas-ink)}
.atlas-switch{cursor:pointer}
.atlas-switch input{position:absolute;right:0;width:52px;height:30px;margin:0;opacity:0}
.atlas-switch i{position:relative;width:52px;height:30px;border-radius:15px;background:var(--atlas-ink-faint);transition:background .2s}
.atlas-switch i::after{content:'';position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:var(--atlas-surface);transition:translate .2s}
.atlas-switch input:checked+i{background:var(--atlas-sign)}
.atlas-switch input:checked+i::after{translate:22px 0}
.atlas-switch input:focus-visible+i,.atlas-picks input:focus-visible+.atlas-pick{outline:3px solid var(--atlas-glow);outline-offset:2px;box-shadow:0 0 0 5px var(--atlas-ink)}
.atlas-picks{display:grid;gap:8px;min-inline-size:0;margin:0;padding:0;border:0}
.atlas-picks[data-pair=true]{grid-template-columns:1fr 1fr}
.atlas-picks>small{grid-column:1/-1}
.atlas-picks legend{padding:0 0 6px;font-weight:700;font-size:var(--atlas-t-line)}
.atlas-picks label{position:relative;display:grid}
.atlas-picks input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.atlas-pick{display:block;min-height:48px;padding:11px 12px 10px;border-radius:10px;box-shadow:inset 0 0 0 1.5px var(--atlas-axis);line-height:1.35}
.atlas-pick b{display:flex;align-items:center;gap:8px;font-size:var(--atlas-t-body);line-height:1.3}
.atlas-pick small{display:block;margin-top:2px}
.atlas-pick i{flex:none;margin-left:auto;font-style:normal;font-weight:600;font-size:var(--atlas-t-small);color:var(--atlas-ink-soft)}
.atlas-picks input:checked+.atlas-pick{background:var(--atlas-note);box-shadow:inset 0 0 0 2.5px var(--atlas-you-ink)}
.atlas-picks input:disabled{cursor:not-allowed}
.atlas-badge{width:26px;height:26px;margin:-3px 0;flex:none}

.atlas-title{position:absolute;left:18px;top:16px;z-index:1;border-radius:12px;padding:14px 20px 11px;background:var(--atlas-sign);color:var(--atlas-on-dark);box-shadow:inset 0 0 0 3px var(--atlas-sign),inset 0 0 0 5px var(--atlas-on-dark),0 6px 22px var(--atlas-cast-2)}
.atlas-title h1{margin:0;font-size:var(--atlas-t-sign);line-height:1.15;font-weight:800}
.atlas-title p{font-size:var(--atlas-t-small)}
.atlas-setup .atlas-strip{top:calc(54.5px + 47.5px*var(--atlas-text,1))}
.atlas-links{display:flex;gap:2px;border-radius:9px;padding:3px;background:var(--atlas-glass);box-shadow:0 4px 14px var(--atlas-cast-1)}
.atlas-links button{border:0;border-radius:7px;background:none;min-height:44px;padding:0 12px;font-weight:600;font-size:var(--atlas-t-small)}
.atlas-question{display:grid;gap:10px}
.atlas-question>h2+.atlas-field{border-top:0}
.atlas-question>*+.atlas-picks:has(legend:not(.atlas-hidden)){margin-top:8px}
.atlas-pad>.atlas-today:first-child{margin:0 0 18px;padding-bottom:12px}
.atlas-more>summary small{display:block;font-weight:400;color:var(--atlas-ink-soft);line-height:1.35}

@container atlas (max-width:1080px){.atlas-sheet{width:330px}.atlas-map{right:346px}.atlas-dock{max-width:calc(100% - 364px)}}
@container atlas (min-width:980px) and (max-width:48em){.atlas-summary{gap:12px}}
@container atlas (max-width:979px){
.atlas{height:auto;min-height:0;display:flex;flex-direction:column;overflow:visible}
.atlas-map{position:relative;inset:auto;aspect-ratio:1.08;max-height:62vh;width:100%;overflow:hidden}
.atlas-summary{position:static;border-radius:0;box-shadow:none;gap:10px;padding:10px 12px;padding-top:max(10px,env(safe-area-inset-top));justify-content:space-between}
.atlas-summary b{font-size:var(--atlas-t-body);line-height:calc(18.7px*var(--atlas-text,1));white-space:nowrap}
.atlas-summary span{font-size:var(--atlas-t-tiny)}
.atlas-season{display:none}
.atlas-score i{width:13px;height:13px}
.atlas-outlook{gap:0 7px}
.atlas-outlook>span:first-child{white-space:nowrap}
.atlas-outlook .atlas-track{width:auto}
.atlas-strip{position:relative;inset:auto;flex-wrap:wrap;gap:0;justify-content:center;background:var(--atlas-ink);color:var(--atlas-on-dark);padding:4px}
.atlas-legend{position:static;flex:1 0 100%;width:auto;max-width:none}
.atlas-legend p{justify-content:space-between;background:none;box-shadow:none;padding:0 0 0 10px}
.atlas-strip .atlas-segments{background:none;box-shadow:none;border-radius:0;padding:0}
.atlas-strip .atlas-segments [aria-pressed=true]{background:var(--atlas-surface);color:var(--atlas-ink);box-shadow:0 1px 3px var(--atlas-cast-1)}
.atlas-menu{position:absolute;right:max(4px,env(safe-area-inset-right));top:4px;width:44px;min-height:44px;background:none;box-shadow:none;color:var(--atlas-on-dark)}
.atlas-sheet{position:static;width:auto;border-radius:0;box-shadow:none;overflow:visible}
.atlas-body{overflow:visible}
.atlas-foot{position:sticky;bottom:0;order:10;z-index:1;display:block}
.atlas-dock{position:sticky;left:0;bottom:0;max-width:none;border-radius:0;padding:10px 14px;padding-bottom:max(10px,env(safe-area-inset-bottom));gap:10px;box-shadow:0 -4px 16px var(--atlas-cast-1)}
.atlas-dock .atlas-go{flex:1;padding-inline:12px}
.atlas-dock .atlas-dark{padding-inline:12px}
.atlas-dock[data-days=true] button{flex:1;padding-inline:8px}
.atlas-dock[data-days=true] .atlas-status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.atlas-status{flex:1}
.atlas-brief,.atlas-brief:has(li:nth-child(6)){position:static;width:auto;max-height:none;border-radius:0;box-shadow:none;background:var(--atlas-note);z-index:0}
.atlas-foot>.atlas-dock{position:static}
.atlas-news{left:0;right:0;bottom:calc(100% + 8px);max-width:none;padding-inline:12px}
.atlas-dock{order:10}
.atlas-reveal,.atlas-shade{position:fixed}
.atlas-title{position:static;border-radius:0;padding:12px 14px 9px;padding-top:max(12px,env(safe-area-inset-top));box-shadow:none}
.atlas-setup .atlas-map{max-height:36vh}
.atlas-setup .atlas-strip{top:auto;justify-content:flex-start;padding-right:52px}
.atlas-links{background:none;box-shadow:none;padding:0}
.atlas-setup .atlas-dock .atlas-dark{flex:none}
}
@container atlas (max-width:619px){.atlas-shade{padding:0}.atlas-shade:has(>[data-asks=true]){place-items:end stretch}.atlas-window{width:100%;height:100%;border-radius:0}.atlas-window[data-asks=true]{width:100%;height:auto;border-radius:16px 16px 0 0}.atlas-window[data-asks=true]>footer>*{flex:1 1 auto}.atlas-window>header{padding-top:max(8px,env(safe-area-inset-top))}.atlas-window-body{padding-inline:16px}.atlas-window>footer{padding-inline:16px;padding-bottom:max(12px,env(safe-area-inset-bottom))}}
@container atlas (max-width:28.6875em){.atlas-summary[data-tight=true] .atlas-outlook{display:block;text-align:right}.atlas-summary[data-tight=true] .atlas-outlook .atlas-track{display:none}}
@container atlas (max-width:23.375em){.atlas-summary{gap:6px;padding-inline:10px}.atlas-score{column-gap:6px}.atlas-outlook{display:block;text-align:right}.atlas-outlook .atlas-track{display:none}.atlas-segments button{padding-inline:9px}.atlas-choices{grid-template-columns:minmax(0,1fr);gap:4px}.atlas-choices .atlas-segments{margin-bottom:8px}.atlas-dock{padding-inline:10px;gap:8px}.atlas-pips{gap:3px}.atlas-pips i{width:11px;height:11px}.atlas-strip{justify-content:flex-start;padding-right:50px}.atlas-legend{margin-right:-46px}.atlas-picks[data-pair=true]:has(svg){grid-template-columns:1fr}.atlas-dock[data-days=true] button{padding-inline:2px;white-space:nowrap}.atlas-dock[data-days=true]:has(.atlas-go) button{white-space:normal}}
@container atlas (max-width:22.4em){.atlas-summary[data-long]{display:grid;grid-template-columns:auto auto;gap:6px 14px}.atlas-summary[data-long] .atlas-outlook{order:1}.atlas-summary[data-long] .atlas-score{order:2}}
@container sheet (max-width:22em){.atlas-picks[data-pair=true]:has(svg){grid-template-columns:1fr}}
@container sheet (max-width:21em){.atlas-steps li{grid-template-columns:4.2em minmax(0,1fr);row-gap:0}.atlas-steps small{grid-column:2}}
@container sheet (max-width:18.5em){.atlas-bars li:nth-child(n),.atlas-bars[data-long=true] li,.atlas-odds li{grid-template-columns:minmax(0,1fr) auto;gap:5px 10px}.atlas-bars li>span:nth-child(2),.atlas-odds .atlas-track{grid-area:2/1/3/3}}
@container atlas (max-width:979px){.atlas-sheet :is(button,summary,[data-group]){scroll-margin-block:16px calc(40px + 72px*var(--atlas-text,1))}}
@container atlas (max-width:19em){
.atlas-summary{display:grid;grid-template-columns:auto auto;gap:6px 14px}
.atlas-outlook{order:1}
.atlas-score{order:2}
.atlas-strip .atlas-segments{flex-wrap:wrap}
.atlas-dock{flex-wrap:wrap}
.atlas-dock .atlas-go,.atlas-dock[data-days=true] .atlas-go{flex:1 0 100%;order:-1}
.atlas-dock .atlas-dark{margin-left:auto}
.atlas-dock[data-days=true] button{white-space:normal}
.atlas-sheet :is(button,summary,[data-group]){scroll-margin-block:16px 210px}
}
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
.atlas-foot{display:contents}
.atlas-news{left:8px;right:auto;bottom:8px;max-width:min(340px,58%);padding-inline:0}
.atlas-brief,.atlas-brief:has(li:nth-child(6)){position:absolute;left:8px;bottom:8px;width:min(340px,58%);max-height:calc(100% - 124px);border-radius:14px;box-shadow:0 10px 30px var(--atlas-cast-4)}
.atlas-sheet :is(button,summary,[data-group]){scroll-margin-block:12px}
}}
.atlas-frame[data-calm=true] *{transition:none!important;animation:none!important}
@media (prefers-reduced-motion:reduce){.atlas-frame *{transition:none!important;animation:none!important}}
`;
