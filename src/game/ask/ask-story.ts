// <imports> written by `npm run imports`: do not edit this block
import { type AtlasBlock } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { atlasCash, atlasOffer } from '../play/atlas-quotes';
import { atlasOpen, atlasRegionName } from '../play/atlas-view';
import { type AskRequest } from './ask-request';
import { askButton, askDo, type AskSaid, type AskTable, askText } from './ask-parts';
// </imports>
// ============================================================================
// ASK: THE REAL PLACES
// ============================================================================
// What the sites and regions of the game are in real life, in a few sentences each. The facts were looked up (the sources
// are listed in V12_IMPLEMENTATION_LOG.md); none of them changes anything in a match.
// ============================================================================

interface AskStory { readonly name: string; readonly text: string; /** How to say it, where that is not plain. */ readonly say?: string }

/** By the name of the site in the game. */
export const ASK_SITE_STORIES: Readonly<Record<string, AskStory>> = {
  'Tour Parliament House': { name: 'Parliament House, Canberra', text: 'Australia\'s parliament has met here since 1988. The building is set into a hill, with grass over its roof, and its flagpole is 81 metres high.' },
  'Visit Australian War Memorial': { name: 'The Australian War Memorial, Canberra', text: 'A museum and a shrine, opened in 1941. Its Roll of Honour carries more than 100,000 names of Australians who died in war.' },
  'Explore Tidbinbilla Nature Reserve': { name: 'Tidbinbilla Nature Reserve', text: 'A valley about 45 minutes from Canberra where koalas, platypuses and kangaroos live. The name comes from the Aboriginal word Jedbinbilla: a place where boys become men.', say: 'tid-bin-BILL-uh' },
  'Hot air ballooning over Canberra': { name: 'Ballooning over Canberra', text: 'Few capitals let balloons fly over their centre, and Canberra is one of them. Every March its Balloon Spectacular fills the sky on nine mornings.' },
  'Visit Sydney Opera House': { name: 'The Sydney Opera House', text: 'Designed by the Danish architect Jørn Utzon and opened in 1973. More than a million tiles cover its roofs.' },
  'Make a rock carving': { name: 'Rock carvings around Sydney', text: 'Aboriginal people cut pictures of animals and people into the sandstone around Sydney, many of them in Ku-ring-gai Chase National Park. They are protected: in real life you look, and do not carve.' },
  'Tour the Blue Mountains': { name: 'The Blue Mountains', text: 'The air over them often looks blue. The usual explanation is fine oil from the eucalyptus trees, which scatters the light. The best-known rocks are the Three Sisters near Katoomba, west of Sydney.' },
  'Surf at Bondi Beach': { name: 'Bondi Beach, Sydney', text: 'About a kilometre of sand, seven kilometres from the centre of Sydney. Its surf life saving club, founded in 1907, is one of the oldest in the world.', say: 'BON-dye' },
  'Visit Uluru': { name: 'Uluru', text: 'A sandstone rock that rises 348 metres above the plain; the way around it is about ten kilometres. It is sacred to the Anangu, its owners, and at their wish nobody has climbed it since October 2019.', say: 'oo-luh-ROO' },
  'Crocodile spotting': { name: 'Crocodiles in the Northern Territory', text: 'Saltwater crocodiles are the largest living reptiles: males can grow longer than five metres. About 100,000 live in the Territory, so swim only where a sign says that it is safe.' },
  'Explore Kakadu National Park': { name: 'Kakadu National Park', text: 'Wetlands, rivers and cliffs on almost 20,000 square kilometres, nearly half the size of Switzerland. Some of its rock paintings are thought to be 20,000 years old.', say: 'KAK-uh-doo' },
  'Swim at Florence Falls': { name: 'Florence Falls', text: 'A double waterfall in Litchfield National Park, about an hour and a half from Darwin. It drops into a clear pool with forest all around.' },
  'Surf at Gold Coast': { name: 'The Gold Coast', text: 'More than 50 kilometres of beaches south of Brisbane. Snapper Rocks is one of its best-known waves.' },
  'Feed kangaroos': { name: 'Kangaroos', text: 'In some animal parks, such as Lone Pine in Brisbane, you may feed them by hand. A newborn kangaroo is no bigger than a bean, and a red kangaroo can leap about eight metres.' },
  'Tour Great Barrier Reef': { name: 'The Great Barrier Reef', text: 'More than 2,900 single reefs along about 2,300 kilometres of coast: the largest coral reef system in the world. It has been World Heritage since 1981.' },
  'Explore Daintree Rainforest': { name: 'The Daintree Rainforest', text: 'It is thought to be more than 100 million years old, and one of the oldest rainforests on Earth. The cassowary lives here, a bird as tall as a person.', say: 'DAYN-tree' },
  'Wine tour in Barossa Valley': { name: 'The Barossa Valley', text: 'German settlers came here in the 1840s, and some of the Shiraz vines planted in 1843 still bear grapes. It is about an hour from Adelaide.', say: 'buh-ROSS-uh' },
  'Explore Adelaide Central Market': { name: 'Adelaide Central Market', text: 'A market that has been open since 1869, with more than 70 traders under one roof.' },
  'Visit Kangaroo Island': { name: 'Kangaroo Island', text: 'Australia\'s third largest island, off the coast of South Australia. At Seal Bay sea lions rest on the beach.' },
  'Dive with Great White Sharks': { name: 'Great white sharks', text: 'Boats from Port Lincoln take divers in cages to the Neptune Islands, about three hours out at sea.' },
  'Hike Cradle Mountain': { name: 'Cradle Mountain', text: 'It is 1,545 metres high. The Overland Track starts here: 65 kilometres and about six days on foot to Lake St Clair.' },
  'Visit Port Arthur': { name: 'Port Arthur', text: 'A prison settlement for convicts from Britain, in use from the 1830s until 1877. Its ruins have been World Heritage since 2010.' },
  'Spot Tasmanian Devils': { name: 'Tasmanian devils', text: 'The largest meat-eating marsupials alive. In the wild they are at home only in Tasmania, and since the 1990s a contagious cancer has killed many of them.' },
  'Tour MONA Art Museum': { name: 'MONA, the Museum of Old and New Art', text: 'A private museum on the river in Hobart, opened in 2011 and built mostly underground. Many visitors come by ferry.', say: 'MOH-nuh' },
  'Tour Great Ocean Road': { name: 'The Great Ocean Road', text: 'About 240 kilometres along the coast, built by some 3,000 returned soldiers from 1919 to 1932. The Twelve Apostles beside it never were twelve: nine rocks stood there, and one fell in 2005.' },
  'Visit Melbourne Museum': { name: 'Melbourne Museum', text: 'It stands in Carlton Gardens beside the Royal Exhibition Building. Many visitors come to see Phar Lap, a famous racehorse of around 1930.' },
  'Wine tasting tour': { name: 'Wine tasting in the Yarra Valley', text: 'Victoria\'s oldest wine region: the first vines were planted in 1838. It lies east of Melbourne, close enough for a day trip.' },
  'Explore Grampians National Park': { name: 'The Grampians', text: 'Sandstone mountains about three hours west of Melbourne. Their Aboriginal name is Gariwerd, and most of the known rock art of Victoria is here.' },
  'Explore Pinnacles Desert': { name: 'The Pinnacles', text: 'Thousands of limestone pillars in yellow sand, the tallest about three and a half metres. They stand in Nambung National Park, about 200 kilometres north of Perth.' },
  'Swim with whale sharks': { name: 'Whale sharks at Ningaloo Reef', text: 'The whale shark is the largest fish in the world, and it lives on plankton. It comes to Ningaloo from about March to July.' },
  'Tour Margaret River': { name: 'Margaret River', text: 'Wine, surf and caves, about three and a half hours by car south of Perth. The first of today\'s wineries was planted in 1967.' },
  'Visit the pink Lake Hillier': { name: 'Lake Hillier', text: 'A pink lake about 600 metres long, on Middle Island off Esperance. The water stays pink in a glass; algae and bacteria that love salt are probably the reason.' }
};

export const ASK_REGION_STORIES: Readonly<Record<string, AskStory>> = {
  QLD: { name: 'Queensland', text: 'Australia\'s second largest state. Its capital is Brisbane, and the Great Barrier Reef lies along its coast.' },
  NSW: { name: 'New South Wales', text: 'The state with the most people: more than eight million, most of them in and around Sydney, its capital.' },
  VIC: { name: 'Victoria', text: 'The smallest state on the mainland. Its capital is Melbourne.' },
  TAS: { name: 'Tasmania', text: 'An island south of the mainland, on the other side of Bass Strait. About half of its land is protected, and its capital is Hobart.' },
  SA: { name: 'South Australia', text: 'The driest state. Its capital is Adelaide, and about three in four of its people live there.' },
  WA: { name: 'Western Australia', text: 'A third of the continent, but only about one in ten Australians lives here. Its capital is Perth.' },
  NT: { name: 'The Northern Territory', text: 'More than five times the size of the United Kingdom, with only about a quarter of a million people. Its capital is Darwin.' },
  ACT: { name: 'Canberra', text: 'The capital of Australia. Neither Sydney nor Melbourne would accept the other one, so a new city was built between them; it got its name in 1913. The Australian Capital Territory is the land around it.', say: 'KAN-bruh' }
};

/** "Is that a real place?": what a site or a region is, and what it offers in the game. */
export function askSayStory(c: AskTable, r: AskRequest): AskSaid {
  const { s, best } = c, t = s.rules.tables, here = s.sides[0].region, place = r.site === null && r.region !== null ? ASK_REGION_STORIES[t.regions[r.region]] : undefined, open = atlasOpen(s, here);
  const said = / (say|saying|pronounce\w*|pronunciation|spell\w*) /.test(` ${r.words} `), tell = (story: AskStory): AtlasBlock[] => [...(said && story.say ? [askText(`Say it like this: ${story.say}.`)] : []), askText(story.text)];
  if (place) {
    const name = atlasRegionName(s, r.region!);
    return { title: `${place.name} in real life.`, blocks: tell(place), next: [`What is there in ${name}?`, ...(r.region === here ? [] : [`Should I go to ${name}?`]), 'Where am I?'] };
  }
  const site = r.site ?? (best?.t === 'challenge' ? best.site : open[0] ?? t.sitesIn[here][0]), { name, region } = t.sites[site], story = ASK_SITE_STORIES[name], free = s.over === null && !s.sides[0].closed[site];
  const offer = free ? atlasOffer(s, site, c.bet) : null, button = offer && c.scene.wait === '' ? [askButton(c, region === here ? offer.move : { t: 'travel', to: region })] : [], any = r.site === null ? 'Every site of the game is a real place, or something you can really do in Australia. ' : '';
  return {
    title: story ? `${story.name}.` : `${name}, ${atlasRegionName(s, region)}.`,
    blocks: [...(story ? tell(story) : []), askText(`${any}${offer ? `In the game ${atlasSiteAs(name)} is in ${atlasRegionName(s, region)}: ${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)} for a stake of ${atlasCash(offer.move.stake)}.` : `In the game ${atlasSiteAs(name)} is in ${atlasRegionName(s, region)}.`}`), ...(button.length > 0 ? [askDo(button)] : [])],
    offers: button, next: [`What are my odds at ${atlasSiteAs(name)}?`, 'Which sites are open here?', 'Where am I?']
  };
}
