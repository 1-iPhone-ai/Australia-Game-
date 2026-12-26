// <imports> written by `npm run imports`: do not edit this block
// </imports>
// ============================================================================
// ASK: EVERYDAY WORDS
// ============================================================================
// Words that are spelled right although the game has no use for them. Without them the spelling repair would turn
// "left" into "leave" and "wallet" into "wall". Ordinary endings (-s, -ed, -ing, -er, -est, -ly) are taken off before a
// word is looked up; words of three letters or fewer are never repaired and stand here for the longer ones made of them.
// ============================================================================

const ASK_EVERYDAY = `
able aboard about above abroad absent accent accept access accident accidental accord account accuse achieve across act activate active actor actual actually add address adequate adjust admire admit adrenaline adrift
adult advance advent adverse adviser advisor aerial affair affect age ageing agency agent ago agree aground aid aim air alien alive all allow alloy ally almost alone along already also although always amateur amazing
ambition ambitious ambush among amount amusing anchor and angry animal anomaly another answer antique anxious any anybody anyhow anymore anyone anything anyway apart app appeal appear append appendix appetite apple
apply aquarium architect archive arena argue arm arming around arrival arrive arrow arse art article arvo ascent ashamed ashore aside ask asleep aspect aspire assassin assault assemble assess asset assist assume
assure astray astute athlete atlas attach attain attention attract attractive attribute auction audience audit author auto automation autumn available average avid avoid awake award aware away awe awesome awful
awhile awkward baby back backfire backpack backup backwards bad badge badly bag bail bait baking balance ball ballet balloon ballot ballpark ban band bang bankrupt bankruptcy banned banner banter bar barbie bare
barely bargain barge barking barn barrel barring base bash basic basin basis basket bat bath battery bay bazaar beach beak bean bear beards beast beat beautiful beauty beaver became because become bed bedtime bee
beer before beg began beggar begin begun behave behind being belief believe believers bell belong below belt bench bend beneath bent beside best bet beta better between beware beyond biased bid big bill billabong bin
bind bingo birthday bit bite bitten bitter bizarre black blackout blame blank blanket blast blaze bleak bleed blend bless blew blimey blind blink blip block bloke blood bloody bloom blow blown bludger bluff blunder
blunt board boat body bogan bogged bogus boil bold bolt bomb bone bonus boo book boom boomerang boost boot booth border bore bored boredom boring born borrow boss botch both bother bottom bought bounce bound bounty
bow bowl box boy brain brake branch brand brave bravo breach bread breadth break breath breathe breed breeze brekkie brew bribe brick bridge brief bright bring broad broke broken brother brought brown browse browser
bruise brush brutal bubble buck bucket bud buddy budget buffer buffet bug bugger build built bull bullet bummer bump bun bunch bundle bunk burden burger burn burnt bury bus bush bust busy but butcher butter button
buy buzz bye cable cake calculator call caller calm came camel camera camp campus can cancel candidate candy cannon cannot canoe cap capable cape captain captive car caravan card care careful carpet carry cart
cartoon carve case cash casino cast castle casual cat catch cats cattle caught causal cause caution cautious cavalry cave caveat cease celebrate cell cellar center central centre century certainly certainty chain
chair champ champagne champion change channel chaos chap chapter character charge charity charm chase chat cheap cheapskate cheats check checklist cheeky cheer cheerful cheese chess chest chew child chilled choice
chook choose chop chose chosen chuck chump chunk cigar city claim clan clash class classic classical classify clause clean clear clever click climate climb clingy clock clone close closed closure clothe cloud clown
club clueless clumsy cluster clutch coach coalition coast coastal coat cocky code coffee coin coincidence coke cold collapse collar collect color colour column combat combine come comedy comes comfort comfy comics
command comment commit common commute compact company compass compel compete competent competition compile complain complaint complete complex complicate compose compute computer con conceal concept concern concert
conclude concrete concur condense condition conditional confirm conflict confuse confused connect connector conquest consider constant constraint construct consume consumer contact contain contempt contend content
contest context continent continue contract contradict contrast convert convey convict conviction convince convoy cook cookie cool cop cope copy corner corpse correct corrupt cosy cot cough could count counter
counterattack country couple coupon courage course courts cove cover coverage cow coward cowboy crack craic crash crawl craze crazy create creative creator creature creek creep crew crikey crime cripple crises crisis
crisp crook cross crow crowd cruel cruelty cruise crummy crunch crush crust cry cryptic crystal cubby cultural culture cunning cup cure curious currency current curry curse curtain curve cushion cushy custom
customary customer cut cute cyclone dad daddy daft daily dam damage dance dandy dare dark darling dart dash dashboard data date daughter dawn day daylight dead deadline deaf deal dealt dear death debate debit debris
decade decay deceive decent decide decision decisive deck declare decline decode decoy dedicate deduce deduct deed deem deep default defect defence defense defensive defer deficit define definite definitely defo defy
degrade degree dehydrate delay delete delicate delicious delight deliver delta delude demand demolish den dense dent deny depart depend dependable depict deplete deploy depress deprive depth derail derive descend
descent describe desert deserve design desire desk despair desperate despise despite destine destroy detach detail detect detection detour develop deviate device devil devious devote dew dial diamond dictate did
didgeridoo die died dies diet differ difference different difficult dig digest digit digital dim dime din dine dingo dinkum dinner dip diplomat dire direct direction director dirt dirty disappear disaster disc
discard discipline disco discount discover discuss disgrace disgust dish disk dismal dismay dismiss display dispute distance distant distinct distract district disturb dive divert divide division dizzy dock docs
doctor dodge doe does dog dollar don donate done donkey doom door dope dose dosh dot double doubt doubtful down downfall downhill downside downturn dozen draft drag dragon drain drama drank drastic draw drawn dread
dreadful dream dress drew dried drift drink drip drive driven drivers drongo drop drought drove drown drug drum drunk dry dual duck dude due duel dug dull dumb dump dunce dune dunno dunny duo during dusk dust duty
dwindle each eager eagle ear early earner earth ease easiest easily east eastern easy eat eaten eating eats ebb echidna economic economical edge edit editor eerie effect effort egg ego eight eighth either elder elect
election elegant elephant eleven elf elite else email embark embarrass emerge emergency emotion emperor empire employ empty emus enable encounter encourage end endgame endless endure energy engage engine enhance
enjoy enjoyable enlighten enormous enough enquire ensure enter entice entire entitle entity entry envious equal equality equip equipment equity era erase error escalate escape esky especially estate ethic evade
evaporate eve even evening eventual ever every everybody everyone everything evidence evident evil evolve exact exactly exam example exceed excel excellent except exceptional excess excite excited exciting exclude
excuse execute exempt exhaust exist exit exotic expand expect expedition expense expert expire explode exploit exploitation exploration explore explosive export expose exposure express extend extensive extent extinct
extra extract extreme eye fable face fact faction factor factual faculty fad fade failure faint fair fairly faith fake fall fallen false falter fame familiar family famine famous fan fancy far farce farm farmers
farther fashion fast fastest fat fatal fate father fathom fatigue fault favor favorite favour favourable favourite fax feast feat feather feature fed federal fee feeble feed feel feeling fell fella fellow felt female
fence fender ferry fetch fever few fewer fewest fiasco fibre fiction fiddle field fierce fifteen fifth fifty fig fight figure file fill film filter filthy fin final finale finalise finalize finally finance financial
financier find fine finger finish finite fir fire firework firm first fiscal fish fisherman fist fit five fix fixed fixture flag flair flame flat flavor flavour flaw flawless flee fleet flew flexible flight flimsy
flip flirt float flock flog flood floor flop flour flow flower flown flu fluctuate fluke flush flutter fly focus foe fog foggy fold folk follow folly fond food fool foolish foot football for forage forbid force
forceful fore foreign forest forever forfeit forge forget forgetful forgive forgo forgot fork form formal format former formula forth fortnight fortunate fortune forty forum forward fought foul found four fourth fox
fraction fragile frame frantic fraud freak free freelance freeze freight french frenzy fresh friction fridge fried friend friendly fright frog from front frost frown frozen frugal fruit fruitless frustrate fry fuel
fulfil fulfill full fully fume fun function fund funnel funny fur furious further furthest fuss futile future fuzzy gadget gag gain galah gallop game gameplay gamer gang gap garbage garden gas gate gather gator gauge
gave geez gem general generic genie genius gentle genuine get ghost giant gibberish giddy gift gig gigantic giggle gin ginger giraffe girl give given glad glance glass glimpse glitch gloat global gloomy glorious
glory glossary glove glow gobble goblin god goddess goes golden gone gonna good goodies goose gorgeous gosh gossip got gotten govern government gown grab grace graceful gracious grade gradual grain grand grandad
grandma grandpa grant graph grasp grass grateful gravel gravy gray graze greasy great greed green greet grew grey grid grief grim grin grip groan grocer groceries groove gross grouchy ground group grow grown growth
grub grudge gruelling grumble grumpy guarantee guard guess guest guide guilt guilty guitar gullible gum gun guru gut gutted guy gym habitat had haggle hail hair half halfway hall hallelujah halt halve ham hammer
hammock hand handful handle hang happen happened happens happy harass harbour hard harden hardest hardly hardship harm harmful harmless harsh harvest has haste hat hatch hate hater hatred haul haunt have having havoc
hawk hay hazard head headache headline headstart heal health heap hear heard heart heat heaven heavy heck hectic hedge height heist held hell hello helmet help helpless hen hence her here hero herself hesitate hey
hiccup hid hidden hide hideous high highlight highly highway hijack hilarious hill him himself hinder hint hip hippo hire his historic historical history hit hits hoard hobby hog hoist hold holders hole holiday
hollow home homeless homework honest honestly honour hood hook hooray hop hope hopeful hopeless hopper horizon horrible horrid horse hospital host hostile hot hotel hotkey hour house hover how however hub huddle hue
hug huge hum human humble humid humour hump hunch hundred hungry hunt hurdle hurrah hurricane hurry hurt hustle hut hype hysterical ice icy ideal idiot ignorant ignore ill illegal illogical image imagine imbalance
immediate immediately immense immune imp impact impatient imply import importance important impossible impress improve improvise impulse inch incline include increase indeed indoor industry infamous infect inferior
infinite inflate inflation ingredient inherit initial inject injure injustice ink inland inn inner innocent inquire insane inside insist inspect inspire instead instinct insult insurance intact integer intend intense
intent intentional interact interesting interfere internal international internet interval intimidate into invade invent invention inventor investor invincible invisible invite invoice involve ion irrational irritate
island issue itch item its itself ivory jab jackaroo jackpot jail jam jar jaw jazz jealous jet jewel jewellery jiffy jig jitter job jockey jog join joke jolly journal joy joyful judge jug juggle juice jumbo jump
jungle junk jury just justice karma keen keep keg kept key keyboard keyword kick kid kidding kidnap kidney kids kin kind king kingdom kiosk kiss kit kitchen kite kitten kiwi knack knee knew knight knock knot know
knowledge known koala kookaburra lab label lack lad ladder lady lag lake lame lamington lamp land landmark landscape lane language lap lapse large largest larrikin laser lasso late lately latent later latest laugh
laughable launch laundry lavish law lawn lawyer lay layer lazy leader leaf leaflet league leak lean leap learn learnt lease least leave led ledge ledger left leg legacy legal legend legit legs leisure lemon lend
length lens lent less lesson let lethal letter lever liable liberal library licence lid lie lied lies life lifeline lifetime lift light lighthouse lightning like likewise limbo limit limited limp line lines linger
link lion lip liquid liquidate list listen lit literally litter little live lively lizard llama load loaf loan lobby lobster local locate lock locked lodge log logged logic logical logs lollies lone long longer look
looks lookup loop loose loosen loot lord lot lots lottery loud lousy love lovely low lowdown lower lowest loyal loyalty lucrative ludicrous lug luggage lull lump lunatic lunch lure lurk luxury lying machine machinery
mad made madness magic magical magnet magnificent magpie maid mail main mainland maintain majestic major make makeover makers male malfunction mall malt mammal man managers mandate mandatory mango manner manoeuvre
mansion many map marathon marble march margin marginal marina mark marker married marries marsh marvel mass massive mast master mastermind mat match matchup mate material math mathematics matter mature max may maybe
mayhem mayor maze meadow meagre meal meaningful meant meantime meanwhile measly measure meat media median mediocre medium meek meet meeting megabucks melon melt member memo memory men menace mend mental mention menu
merchant mercy mere merge merit merry mess message met metal meter method mice mid midday middle midnight midway might mile military milk mill million millionaire mimic min mind mine minefield mineral mingle mini
minor mint minus minute miracle mirror misadventure misery misfortune misjudge mislead misplay miss missile missing mission mistake mistaken mistrust misunderstand misuse mix mixture moan mob mobile mock mode model
moderate modern module moment momentum moneybags monkey monopoly monster month mood moon mop mope moral morale more morning moron mortem mortgage mosquito most mostly motel mother motion motivate motive motor mount
mountain mourn mouse mouth movement mover movie mozzie much muck mud muddle muddy mug multiple multiplier multiply mum mumble mummy muscle museum mushroom music must mute mutter mutual myself mysterious mystery myth
nag naive name nanny nap narrow nasty nation native natural naturally nature naughty navigate near nearby nearest nearly neat neck need needle needless negative neglect negligible negotiate neighbor neighbour neither
nerd nerve nervous nest net nets network neutral never nevertheless new newbie news newspaper nice nickel night nightmare nil nimble nine ninety ninja ninth nip noble nobody nod noise none nonetheless nonsense noob
noon nor normal normally north nose nostalgic not notch note noteworthy nothing notice notify notion novel novelty novice now nowhere nudge nuisance numb number nun nut nuts oak oar oath obey object oblige obscure
observe obsess obsolete obstacle obtain obvious obviously occur ocean odd oddly odour off offence offend offer office officer official offset often oil okay old older oldest olive omen ominous omit onboard once one
ones ongoing online only onto onward oops opal open opened operate opinion opportune oppose opposite opt optimise optimist optimum optional orange orb orbit order ordinary ore organise origin original orphan other
others otherwise ouch ought our ours out outback outbid outcast outclass outcome outdated outdo outgoings outlay outlet outline outlive outnumber outpace outright outrun outside outsmart outstanding outta outwards
outwit oven over overall overboard overcome overdo overdraft overdue overkill overland overlap overlay overload overlook overnight overpay overpriced overrated overseas overshoot overspend overtake overview overwhelm
owe owl own owners oyster pace pack packet pact pad paddle page paid pain painful painless paint pair pal palace pale palm pan panda pandemic panel panic paper par parade paradise paralyse paranoid parcel pardon
parent park parrot part particular partly partner party pass passage passion passive past pasture pat patch patent path pathetic patience patient patronise pattern pauper pavement pavlova paw pay payday payment
payoff payout payroll pea peace peaceful peak peanuts pearl peasant peck peculiar pedal peek peer pen penalty pending penguin peninsula penny pension people perfect perfectly perform perhaps peril period perish perk
permanent persist person persona personal persuade pest pet petrol petty phantom phase phenomenal philosophy phone photo phrase physical physics piano pick picnic picture pie piece pier pig piggy pile pilgrim pill
pillow pilot pin pinch pinpoint pint pioneer pipe pirate pit pitch pitfall pitiful pity pizza place plague plain plane planet plank plant plaster plastic plate platform platypus plausible play player playful playing
plead pleasant please pleasure pledge plenty plight plot ploy pluck plumber plummet plump plunder plunge plural plus ply poach pocket pod poem poet poetic poetry point pointers pointless poison poke pole police
policy polish polite politics poll pollution pond pony pool poor poorest pop populace popular populate population pork port portfolio portion posh positive possess possible possibly post postage postal postcard
posters postpone posture pot potato potent potential potion pouch pounce pound pour poverty powder power powerful practical practice practise prairie praise prank prawn pray preach precaution precede precinct
precious precise predator preference prejudice premise premium prepare presence present preserve president press pressure prestige presume pretend pretty prevail prevalent prevent preview prey priceless pride priest
primary prime prince princess print priority prison privacy private privilege prize pro proactive probable probably probe problem proceed process procrastinate produce producers product production productive profit
program progress project promise promote prompt prone proof propel proper properly property proposal propose prospect prosper protection protest proud prove proven provide provoke prowl prudent psychic pub public
publish puddle pug pull pulse pun punch punctual puncture punish punt puny pup pure purple purpose purse pursue pursuit push put puzzle pyramid qualify quality quantity quarrel quarry quarter queen queer query quest
question questionable queue quick quickest quickly quicksand quid quiet quirk quite quiz quota quote rabbit race racket radar radical radio raffle raft rag rage raid rail railway rainbow raise rake rally ram ramble
ran ranch range rank ransom rap rapid rarity rash rat rate rather ratio rational rattle ravage rave raw ray reach react reaction reactor read ready real realise reality realize really realm reap rear rebate rebel
rebuild recall recap receive recipe reckless reckon recoil recommend reconsider record recount recoup recruit recycle red redeem redo reduce reduction reel refer referee refine reflect reform refresh refuge refund
refusal refuse refute regain regard regime regional regret regretful regular regulation rehearse reimburse reject rejection rejoice relate relation relative relax relay release relegate relentless relief relieve
religion rellie reload relocate relocation reluctant rely remain remark rematch remedy remember remind remorse remote removal remove renege rent rental repair repeat repent replace replay reply report reputation
request require resell resent reserve reset reside resign resist resolve resort resourceful respawn respect respond response rest restart restaurant restless restore restrain result resume retail retain retaliate
retire retreat retry return reunion reuse reveal revenge revenue reverse revert review revise revive revolt reward rewind rhyme rhythm rib rice richest rid ridden riddle ride ridge ridiculous rifle rig right rim ring
riot rip ripe ripoff ripper ripple rise risen rivalry river road roam roar roast rob robbed robber robot robust rock rocket rod rogue role roll romantic roof rookie room rooster root rope rose roster rot rotate
rotation rotten rough roulette round rout route routine row royal royalty rub rubber rubbish ruby rude rug rugby ruin rule rulers rum rumble rumour run rung rush rusty rut ruthless sack sacred sacrifice sad saddle
safari safeguard safety sag said sail sailor saint sake salary salesman salmon salt salvage salvation same sand sandwich sane sap sarcasm sat satisfy savage save saved savvy saw say scale scam scan scar scarce scare
scarlet scatter scenario scene scenery scenic schedule scheme scholar school science scold scoop scope scorch scorpion scout scrap scrape scratch scream screen screw script scroll scrub scuba sculpture sea seagull
seal seaport search seashore seasick seaside seasonal seat second secret section sector see seed seeing seek seem seen segment seldom select selection self selfish send sensational sense sensible sensitive sent
sentence separate sequence serene serial series serious seriously serpent serve server service servo session set setback settle seven seventh seventy several severe sew shack shade shadow shake shaken shall shallow
shame shameful shape share shared sharp shatter she shed sheep sheet sheila shelf shell shelter sheriff shield shift shilling shine ship shipment shipwreck shirt shiver shock shoe shone shoot shoplift shore short
shortage shortcut shorten shot shotgun should shoulder shout shove shovel show showdown shower shown shrank shrewd shrimp shrink shrug shrunk shuffle shut shuttle shy sick side sidekick sidetrack siege sigh sight
sightseeing sign signal silence silent silly silver similar simple simplify simply simulate sin since sincere sing single singular sinister sink sip sir sister sit situate situation six sixty size skate sketch ski
skies skim skimp skin skint skip skull sky skyrocket slack slam slang slap slash slaughter slave sleep sleeve slept slice slick slid slide slight slim slip slippery slope sloppy slot slow slowest slowly sluggish
slump sly smack small smart smash smell smile smoke smokers smoko smooth smug smuggle snack snag snail snake snap snatch sneak sniff snooze snore snorkel snow snowball soak soar sob sober social society sock soft
soil soldier sole solid solo solution solve some somebody somehow someone something sometimes somewhere son song sook soon sooner sorcery sore sorrow sorry sort sorta sought soul sound soup sour source sourly south
southern souvenir sow spa space spam span spare spark sparkle spatial speak spear special specialist specific specify spectacular speculate speech speed spell spent spike spill spin spine spiral spirit spit spite
splash splendid split splurge spoil spoilt spoke spoken sponge spontaneous spoon sporadic sport spot spotless spouse spout sprang spray spread spree sprint sprung spurious spy squad squander square squash squeak
squeeze squid squirrel stab stable stack stadium staff stage stagger stagnant stagnate stain staircase stairs stakeholder stale stalemate stalk stall stamina stamp stance stand standard standby star stare start
starters startle starve stash stat state statement static station statistic statue status staunch stay stayer steady steal stealth steam steel steep steer stellar stem step stick stiff still sting stink stint stir
stock stockpile stoked stole stolen stomach stomp stone stonks stood stool stoop storage store storm story storyline stout straight straightforward strain strait strand strange strap strategic stray stream street
strength strengthen strenuous stress stretch strewth strict stride strife strike string strip strive stroke stroll strong struck structural structure struggle stubborn stubby stuck student studio study stumble stump
stun stupid stupidity sturdy stutter style sub subject submit subpar subset substance substitute subtle subtract succeed success successful successor such suck sudden suddenly sue suffer sugar suit suitable suitcase
suite sulk sum summary summit summon sun sunburn sunday sundown sunk sunlight sunrise sunscreen sunset sunshine super superb superior superstar supply support suppose surely surface surge surgery surplus surprise
surprised surreal surrender surround survey survive survivor sushi suspect suspend suspicious sustain swagman swallow swamp swap swarm swear sweat sweep sweet swell swift swim swindle swing swipe switch swoop sword
symbol symbolic sympathy system systematic systemic tab table tablet tackle tactical tag tail taken takers tale talent talk talkative tall tame tan tangible tangle tank tantrum tap tape tar tardy target tariff tarp
task taste tatters taught tax taxes tea teach teacher team teamwork tear tease technical tedious teenager telephone telescope tell temper template temple temporary tempt temptation ten tenant tend tenfold tenner
tennis tense tension tent tenth term terrain terrible terribly terrify terror test testament text than thank thankful thanks that thaw the theater theatre thee their them theme themselves then theory therapy there
thereabouts therefore these they thick thief thieve thin thing think third thirst thirsty thirty this thongs thorn thorough those though thought thoughtful thous thousand thrash thread three threshold threw thrifty
thrill thrive throat throne throttle through throughout throughput throw thrown thru thug thumb thunder thunderstorm thus thwart tick ticket tidal tide tidy tie tied tier ties tiger tight tighten tile till timeline
timer timid tin tinker tiny tip tipoff tire tired titan title toast toddler toe toes together toggle toilet token told tolerate toll tomb tomorrow ton tone tongue tonight tonne too took tool toolbox tooth top topic
topple tops tore torment torn tornado torture toss total totally totem touch tough toughen tour tourism tourist tourney tow toward towards tower town toxic toy toys trace track tractor trade tradie trading
traditional traffic tragedy tragic trail train traitor tram tramp trample tranquil transaction transfer transform transit translate translator transport trap trash trauma tray treacherous tread treason treasure treat
treatment tree trek tremble tremendous trench trend trespass trial tribe tribute trick trickle trifle trigger trim trio triple triumph trivia trivial troll trolley trophy trot trouble troublesome trounce trouser
truck trudge true truly trump trunk trust trustworthy truth try tsunami tub tuck tug tumble tuna tundra tune tunnel turbo turf turkey turmoil turn turnover turtle tussle tutor twelve twenty twice twin twist twitch
two tycoon type typical typo tyre ugly ultimate ultra umbrella umpire unable unaffordable unattractive unaware unbeatable unbelievable unbiased uncertain uncle unclear uncomfortable uncommon undecided under underdog
underestimate undergo underground undermine underpaid underpriced underrated understand understood undervalued undo undone undoubtedly uneasy unemployed uneven unexpected unfamiliar unfortunate unfortunately unhappy
unhelpful unicorn uniform unimportant uninterested union unique unit unite universal universe university unknown unless unlike unlimited unload unlock unmatched unnecessary unpack unpaid unplanned unpopular
unprepared unprofitable unrealistic unreliable unrest unsafe unsolved unstable unstoppable unsuccessful unsure untapped until untouched unusable unused unusual unwanted unwilling unwise update upgrade uphill uplift
upmarket upon upper uproar uproot upset upside upstairs upward urban urge urgency urgent usable usage use used useful useless user uses usher usual usually utility utter vacant vacate vacation vague vain valid valley
valuation van vandal vanish variable variety various vary vase vast vat vault vegemite vegetable vehicle vendor venture venue verb verdict verify versatile version very vet veteran veto viable vibe vicious victim
video view vigilant village villain vine vintage violate violent violet virgin virtual virtue virus visa visible vision visitor visual vital vivid vocal voice volatile volcano volume volunteer vote voters voucher vow
voyage vulnerable vulture wade waffle wag wait wake walk wall wallaby wallet wander wane want wanted war warden warehouse warfare warm warmth warn warnings warp warrant warrior was wash wasp waste wasted wasteful
watch water wave wax way weak weapon wear web website wed wedding wedge weed week weekday weekend weekly weep weigh weight weird weirdo welcome well went were west western wet wets whack whale wharf what whatever
whatsoever wheel when whenever where whereabouts wherever whether which while whim whine whinge whip whirl whisky whisper whistle white who whoever whole wholesale whom whose why wicked wide widen widespread widow
width wield wife wig wiggle wild wildcard wilderness wildfire wildlife willow wimp win wind windfall window wing wink winner wipe wipeout wire wisdom wise wish wit witch with withdraw withhold within without witness
wizard wobble woke woken wolf woman wombat women won wonder wonderful wondrous wood wooden word wore work workable worker workload world worldwide worm worn worse worsen worship worst worth worthless worthwhile would
wound wow wrap wreck wrest wrestle wretched wrinkle wrist write writer written wrong wrote yacht yak yakka yard yeah year yell yellow yes yesterday yet yield yikes yonder you young youngster your yourself youth yummy
zap zebra zero zigzag zilch zip zombie zone zoo zoom
doable undoable cousin nephew niece uncle aunt grandson granddaughter grandpa grandma resale budge kill intro outro crate hung parlay averse afresh whereas sitrep nerf cark lavender fraser summary
monday tuesday wednesday thursday friday saturday sunday january february march april june july august september october november december christmas easter
influence business today after anywhere been maximum aggressive necessary remember disappeared suddenly unfortunately everybody everywhere sometimes important immediate especially
consequence consequences drought bushfire flood festival heatwave
`;
/** Words people use when they ask, the most frequent first: with the words of the game, what a misspelled word may be mended to. */
export const askUsual: readonly string[] = `
what that whats this which would where there from when game please here want still more something right thing play most could tell anything before like other chat many happens left come match into everything same
tomorrow give another need know pilot wrong your change than down some only away first then three morning player show they possible whole adviser around nothing actually never night pick suppose moment point enough
every exactly went wheres while else playing already second against must really think getting line wait balance character count might start them beat total list once pays well five made said were gone somewhere week
without different number look special whether extra gonna instead these wants even explorer prize bonus find four gets happen little pass retry amount bring button close kindly mate success thinking through carry
hundred sensible waste being both each finished graph overnight read thats until used wallet worst carrying fifty highest looking skip till times daily free front later least makes rate return reward straight theres
call comes harder reckon spent ends follow normal quick real become daughter easy final half machine near rest rivals stock surfing trading twice very allowed choice deal drop gives mistake often person pocket sign
undo wonder available click counts decide guess hang less matter mind overall payout restart smarter damage fast flag general higher masteries ones rather screen shot step taken told zero always bother case crack
curious current decent dump easier effect ever gambling looks mode nights players remaining short side sleep strong supposed switch tonight trips couple dead difficulty ended fair feels guaranteed hands lowest menu
nice outcome overtake rank secret shift stand style those usually badly block characters colours computers controls ending evening feeding figure flog followed fortune lend picked present press progress remind roll
sense size sound sounds started succeed telling thanks trade under useful whose above affects begin care careful changed changing choose conditions continue decides deserves draw early easiest empty equal fetch fine
finishes full having honest ignore kind legend limit lower missed paid part penalty product quickest recap redo reset send setting shows simply since skint skipping stack steps strongest talking their trick trust
unpaid woke anyone basics blow bonuses cautious changes coins curve downside expected fall fancy faster fastest flight forgot grand greyed hard honestly improve keeps locked longer love meant mess nearly needed
numbers others particular poorer prevent pull reach repeat seems several shall silly somehow speed target thousand took track unused weak wondering yourself accident advance affect anyway attempting average avoid
bargain besides book burn charge check decided decision earns earth exit fill fourth hand helper imagine itself jackpot jump learn method missing offer ought owns purse quickly resell reverse rolls saved seven
showing shrank single small someone such suggested tough towards waiting walk account along anymore auto beginner boost brings chase claimed clicked closes crafted crash dearer disappear distance effects failures
feature flew flights flopped foot forty fresh held hole hope levelling listened loaded loose lots materials maths matters merchant miles miss music name nearby nobody order people poor pressed pretty punt pure push
reasoning receive reckless remains repeating returned rewind sink skips smallest soon sudden tail teach tells thank third tougher town travelled turning wasted weekend worked able advisor agree alone arrive balloon
bankrupt based beats becomes believe below blunder breaker buttons called came cannot chose clock coin convinced counted counter country dark dear define double dumb during either entirely feel figures flops flying
forget further games grateful grown hardly hate heaps hoping hurry ignoring immediately included keen largest latest leaves legit load logic main marks maybe mute offers outbid past picture plant plays plus prizes
process projected reaching report richer ride rise roughly rubbish savings schedule settling shadow simplest slept slow snatch somebody soonest sort spots stage steering stick stronger succeeding surely survive swap
symbols system talk terms thrown tomorrows trouble true twenty view watch winnings word wrap today after influence business businesses anywhere maximum minimum been aggressive necessary
remember disappeared together because between finally suddenly unfortunately difference difficult available everybody everywhere someone sometimes tonights todays yesterdays opponents opponent important percentage
strategy strategies recommend recommended recommendation explanation original usually immediate especially definitely
`.trim().split(/\s+/);
/** Spelled right. */
export const askEveryday: ReadonlySet<string> = new Set(ASK_EVERYDAY.trim().split(/\s+/));
