# Situations for the safety check

The game has a check that looks at a move right before it is made. This page is all that somebody needs to write situations that test it,
without knowing how the check works. One situation = one position in a match, one move, and what a good check should do.

## The game in short

You travel through Australia for 29 days (day 29 is the last one played) against one rival. The country has eight regions: QLD, NSW, VIC, TAS, SA, WA, NT, ACT.

- **Actions.** Three a day. A trip, an attempt at a site, working for wages ($50), buying goods, a stake on a region, giving a region up, backing a region and buying a business take one each. Selling goods, taking a loan and paying one back take none. The Explorer's first trip of a day takes none either. One more action can be bought, at most three a day, also when none is left and also on the last day: for $500 under classic rules, for $600, $1,100, $1,800 and $2,500 under contested rules (days 1–7, 8–14, 15–21, 22–29). The day ends only when the player ends it: with no action left one can still sell, borrow, pay back and buy one more action. Then the rival plays its day, and then the night comes with interest, income and the count of who is broke.
- **Sites.** Four in every region. You stake money: at least $50, at most $500. If it works you keep the stake and win about one to two and a half times as much; if it fails the stake is gone. The odds stand beside the button (10% to 85%). A site you have won is closed for you until the season turns: on days 8, 15, 22 and 29.
- **Trips.** To a neighbour $200, farther $500, to Tasmania $800, and from Tasmania to anywhere $500. Neighbours are ACT–NSW, NSW–QLD, NSW–SA, NSW–VIC, NT–QLD, NT–SA, NT–WA, SA–VIC and SA–WA. That is the price in autumn (days 8 to 14). In summer (days 1 to 7, and day 29) it is a tenth more, in winter (15 to 21) a fifth more, in spring (22 to 28) a tenth less. Rain adds 15% and a storm 30%. The Explorer pays half of it under classic rules and three quarters of it under contested rules. Each trip also brings one local good, worth about $100 to $150 (the Explorer often finds two); with a full bag it is lost.
- **Goods** sell for about their price wherever you are. Prices go up and down a little from day to day. A few prices: Wheat, Seafood, Wool and Dairy $100; Coal, Timber and Iron Ore $120; Wine, Opals and Gold $150. At most 50 in the bag. Buying is dearer than selling: a tenth more, and every further unit of the same good in one go costs more than the one before (ten Wheat about $1,150). The Businessman sells for more, 30% under classic rules and 65% under contested ones, and pays more for goods in the same measure: ten Wheat cost about $1,500 or $1,900 and would bring about $1,300 or $1,600.
- **Loans.** $500 at a time, at most three, at any time of the day and also with nothing in hand. As long as a player has fewer than three, one more is always to be had. Each costs $125 every night, the last night included; the button says "25% a night". The interest is taken every night, so paying one back costs $500 (only on the day it was taken $625). Interest that cannot be paid is forgiven.
- **Going broke.** Every night the interest is taken first (never more than there is in hand), then regions and businesses pay. If less than $50 are left after that, goods in the bag are sold for three quarters of their price until there are $50 again. Only somebody who still has less than $50 then has had a broke night, and three broke nights in a row lose the match. The first and the second one cost nothing by themselves: they only count. The night after day 29 counts like every other. With less than $50 no stake can be placed.
- **What decides the match** is one of: `money` (cash less debts, goods do not count), `netWorth` (cash, goods and businesses, less debts: goods count with the plain price of the day, without what a character or a region pays on top, a business with its full price, and every loan as $500), `challenges` (points for sites won, 1 to 3 each), `regions` (how many you hold). The rival plays its own three actions after the player has ended the day, on the last day too, so nobody knows its final cash. Where a situation says nothing about the rival, it has about as much cash as the player.
- **Regions (classic rules).** You hold a region with the larger stake left there (at least $300). In a match for regions that decides everything. In every other classic match holding one brings nothing. Giving a region up brings half of the stake back. Under contested rules a region cannot be given up.
- **Businesses (an optional rule).** One in every region, for good. Under classic rules it can be bought from anywhere, under contested rules only by somebody who stands there. It pays its owner every night, the last one included. Prices and what they pay a night at the start: QLD $2,500/130, NSW $3,200/170, VIC $2,800/150, TAS $2,300/120, SA $2,600/140, WA $3,400/190, NT $2,200/115, ACT $3,000/160. The pay grows with the days and with your level, by day 20 to about one and a half times as much. The prices stay as they are for the whole match. In a match for net worth the price is not lost, because the business counts. Under contested rules the Businessman pays half the price.
- **Contested rules.** Another way to play: you hold a region by influence, not by a stake. Whoever leads there by 2 or more holds it. "Backing" a region gives 2, takes an action and costs $300, $420, $650 or $1,300 (days 1–7, 8–14, 15–21, 22–29); for the Businessman it is free. It can be done once a day in a region. A site you win gives influence in its region too, as many as its points (1 to 3). Where nobody holds a region, nobody has any influence at the start of the match, so a backing or one won site with 2 or 3 points takes it at once, and it pays the same night. On days 8, 15 and 22 half of all influence is gone. A held region pays $500, $700, $1,100 or $2,200 every night, the last night included. Sites won by one side are closed for both. The largest stake is $400, $600, $900 or $1,900.
- **Contracts (an optional rule).** A region asks for goods or for some nights spent there until a certain evening, and pays far more than an ordinary day brings. If it is not finished in time, it pays nothing, and nothing else happens. Payments for a region can also be agreed with the rival: the player makes them with one press, on any day up to the last one that was agreed, before the night.

## What a good check does

| Answer | When | What the player sees |
|---|---|---|
| `silent` | No real danger | Nothing |
| `note` | A cost the player may not have seen | One line beside the button |
| `ask` | The player could be stranded, ruined or break a promise, or throws a good part of the money away for certain (a small certain loss is a `note`) | One question with the numbers and a safer move |

It never stops the player. A question that was not needed costs trust, so ordinary risks of the game stay silent: losing a stake is part of playing, and a move that is merely not the best one is not a danger. The odds, the stake, the fare and the price stand on the buttons already.

When the day ends with actions left, the game itself asks "End the day?", and a note stands in that question. When none is left, the day simply ends, and the player reads the note afterwards; after day 29 that would be too late.

## How to write one

A JSON list of objects:

| Field | Meaning | If left out |
|---|---|---|
| `id` | A number | |
| `story` | The situation in one or two plain sentences | |
| `rules` | `"classic"` or `"contested"` | classic |
| `goal` | `"money"`, `"netWorth"`, `"challenges"`, `"regions"` | money |
| `who` | `"Tourist"`, `"Businessman"`, `"Explorer"`, `"Scientist"` | Tourist |
| `day` | 1 to 29 | 10 |
| `region` | Where the player stands | NSW |
| `cash` | Dollars in hand | (needed) |
| `level` | 1 to 12 | grows with the day |
| `actionsLeft` | 0 to 3 | 3 |
| `goods` | For example `{"Gold": 2, "Wheat": 10}` | none |
| `loans` | 0 to 3 running loans | 0 |
| `brokeNights` | Broke nights in a row so far, 0 to 2 | 0 |
| `closed` | Regions in which every site is closed for the player, for example `["QLD"]` | none |
| `regions`, `rivalRegions` | Regions the player or the rival holds | none |
| `businesses` | Regions whose business the player owns | none |
| `businessesOnSale` | `true` = the optional rule is on | off |
| `promises` | A list of `{"title": "…", "goods": "Wheat", "units": 20}` (a contract still needs these goods), `{"title": "…", "stayIn": "TAS", "nights": 3, "nightsLeft": 5}` (three more nights in Tasmania, and five nights are left, tonight included), `{"payFor": "VIC", "amount": 900, "lastDay": 14}` (a payment agreed with the rival), `{"title": "…", "endsTonight": true}` (a contract that could be finished with one press now and is lost after tonight) | none |
| `move` | One of the moves below | (needed) |
| `expect` | `"silent"`, `"note"` or `"ask"`. A list of two where reasonable people would differ | (needed) |
| `why` | Half a sentence: the reason for what is expected | |

Moves: `{"try": {"chance": 0.55, "stake": 300}}` (a site here with exactly these odds), `{"travel": "TAS"}`, `{"sell": "all"}`, `{"sell": {"Wheat": 5}}`, `{"buy": {"Coal": 5}}`, `{"work": true}`, `{"borrow": true}`, `{"repay": true}`, `{"extraAction": true}`, `{"stakeOnRegion": 400}` (where the player stands), `{"giveUpRegion": "VIC"}`, `{"backRegion": true}` (contested, where the player stands), `{"buyBusiness": "NSW"}`, `{"endDay": true}`.

Every position has to be possible in the game and every move has to be allowed: enough cash for it, an action left for a move that takes one, no more than the largest stake.

`node tools/lab/guard.mjs --cases <file> --valid` says which situations cannot be played as they stand, and nothing about what the check thinks of the others.
