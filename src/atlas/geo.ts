// <imports> written by `npm run imports`: do not edit this block
import { type AtlasRegionId } from './types';
// </imports>
// The outline of Australia and where things sit on it. Outlines from the MIT-licensed Datamaps project (see CREDITS at the end).

/** Regions in the order the keyboard visits them. */
export const ATLAS_REGION_IDS: readonly AtlasRegionId[] = ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'];
export const ATLAS_REGION_NAMES: Readonly<Record<AtlasRegionId, string>> = { ACT: 'Canberra (ACT)', NSW: 'New South Wales', NT: 'Northern Territory', QLD: 'Queensland', SA: 'South Australia', TAS: 'Tasmania', VIC: 'Victoria', WA: 'Western Australia' };

/** Latitude and longitude to map units (1,000 units from the west coast to the east coast). */
export const atlasPoint = ([lat, lon]: readonly [number, number]): readonly [number, number] => [(lon - 112.9) / 41.1 * 1000, -(lat + 10) * 27.307];

/** Where the sites lie, by name: latitude and longitude, moved a little where two markers would touch. */
export const ATLAS_PLACES: Readonly<Record<string, readonly [number, number]>> = {
  'Surf at Gold Coast': [-27.9, 153.2], 'Feed kangaroos': [-25, 147.6], 'Tour Great Barrier Reef': [-19, 148.4], 'Explore Daintree Rainforest': [-15.9, 145.2],
  'Visit Sydney Opera House': [-33.6, 151.3], 'Make a rock carving': [-31.2, 142.9], 'Tour the Blue Mountains': [-32.6, 149.6], 'Surf at Bondi Beach': [-34.7, 150.8],
  'Tour Great Ocean Road': [-38.7, 143.2], 'Visit Melbourne Museum': [-37.8, 145.3], 'Wine tasting tour': [-36.4, 146.6], 'Explore Grampians National Park': [-36.7, 142],
  'Hike Cradle Mountain': [-41.6, 145.6], 'Visit Port Arthur': [-43.2, 147.8], 'Spot Tasmanian Devils': [-41.2, 147.9], 'Tour MONA Art Museum': [-42.8, 146.7],
  'Wine tour in Barossa Valley': [-33.4, 139.6], 'Explore Adelaide Central Market': [-35.2, 139.4], 'Visit Kangaroo Island': [-35.8, 137.2], 'Dive with Great White Sharks': [-33.4, 135.2],
  'Explore Pinnacles Desert': [-29.8, 115.6], 'Swim with whale sharks': [-22.8, 114], 'Tour Margaret River': [-33.8, 115.6], 'Visit the pink Lake Hillier': [-33.4, 122.6],
  'Visit Uluru': [-25.3, 131], 'Crocodile spotting': [-15.4, 134.6], 'Explore Kakadu National Park': [-13.1, 132.9], 'Swim at Florence Falls': [-14.2, 130.4],
  'Tour Parliament House': [-35.3, 149.1], 'Visit Australian War Memorial': [-35.3, 149.1], 'Explore Tidbinbilla Nature Reserve': [-35.3, 149.1], 'Hot air ballooning over Canberra': [-35.3, 149.1]
};

/** The names of the sites are what one does there ("Make a rock carving"). Inside a sentence they need a noun: "won the rock carving". One thing each, so that "is open" fits. */
export const ATLAS_SITE_WORDS: Readonly<Record<string, string>> = {
  'Surf at Gold Coast': 'the Gold Coast', 'Feed kangaroos': 'the kangaroo feeding', 'Tour Great Barrier Reef': 'the Great Barrier Reef', 'Explore Daintree Rainforest': 'the Daintree Rainforest',
  'Visit Sydney Opera House': 'the Sydney Opera House', 'Make a rock carving': 'the rock carving', 'Tour the Blue Mountains': 'the Blue Mountains tour', 'Surf at Bondi Beach': 'Bondi Beach',
  'Tour Great Ocean Road': 'the Great Ocean Road', 'Visit Melbourne Museum': 'Melbourne Museum', 'Wine tasting tour': 'the wine tasting tour', 'Explore Grampians National Park': 'Grampians National Park',
  'Hike Cradle Mountain': 'Cradle Mountain', 'Visit Port Arthur': 'Port Arthur', 'Spot Tasmanian Devils': 'the Tasmanian devil spotting', 'Tour MONA Art Museum': 'the MONA Art Museum',
  'Wine tour in Barossa Valley': 'the wine tour in Barossa Valley', 'Explore Adelaide Central Market': 'Adelaide Central Market', 'Visit Kangaroo Island': 'Kangaroo Island', 'Dive with Great White Sharks': 'the dive with great white sharks',
  'Explore Pinnacles Desert': 'the Pinnacles Desert', 'Swim with whale sharks': 'the swim with whale sharks', 'Tour Margaret River': 'Margaret River', 'Visit the pink Lake Hillier': 'the pink Lake Hillier',
  'Visit Uluru': 'Uluru', 'Crocodile spotting': 'the crocodile spotting', 'Explore Kakadu National Park': 'Kakadu National Park', 'Swim at Florence Falls': 'the swim at Florence Falls',
  'Tour Parliament House': 'Parliament House', 'Visit Australian War Memorial': 'the Australian War Memorial', 'Explore Tidbinbilla Nature Reserve': 'Tidbinbilla Nature Reserve', 'Hot air ballooning over Canberra': 'the balloon ride over Canberra'
};
export const atlasSiteAs = (site: string): string => ATLAS_SITE_WORDS[site] ?? site;

/** Where a visitor's marker stands in each region. */
export const ATLAS_HUBS: Readonly<Record<AtlasRegionId, readonly [number, number]>> = { ACT: [-35.3, 149.1], NSW: [-32.6, 147.6], NT: [-19.6, 133.5], QLD: [-22.4, 146.2], SA: [-31.2, 137.4], TAS: [-42.2, 146.7], VIC: [-36.9, 144.2], WA: [-27.6, 121.2] };
/** The callout that stands for the ACT, which is too small to press on the map itself. */
export const ATLAS_ACT_CALLOUT = { x: 1026, y: 756, r: 31 } as const;

/** Outline and label position of each region, in map units. */
export const ATLAS_OUTLINES: Readonly<Record<AtlasRegionId, { readonly d: string; readonly label: readonly [number, number] }>> = {
  ACT: { label: [879, 696], d: 'M887 693L883 693L879 708L876 703L874 691L881 687L887 693Z' },
  NSW: { label: [888, 565], d: 'M920 686L918 688L906 707L906 719L901 733L902 751L859 732L854 712L848 708L828 713L821 710L814 711L799 709L795 706L781 706L781 712L775 714L759 699L746 692L742 688L741 677L726 672L722 677L718 665L709 658L698 661L684 656L684 519L878 519L890 507L910 506L922 509L934 517L936 524L940 518L951 516L950 506L964 499L979 501L988 496L990 500L990 515L986 521L980 551L975 566L978 571L974 587L964 606L964 613L956 621L946 625L935 645L933 656L925 664L920 686ZM887 693L881 687L874 691L876 703L879 708L883 693L887 693Z' },
  NT: { label: [498, 351], d: 'M611 179L611 437L392 437L392 133L398 139L397 132L408 140L407 132L411 133L400 120L409 106L413 94L415 96L423 91L419 80L425 73L431 74L431 65L442 65L440 60L452 63L481 58L479 49L482 45L475 39L467 42L461 36L464 31L470 39L469 31L473 31L481 41L488 37L494 47L502 51L509 47L528 56L532 53L540 62L546 61L561 48L554 59L559 59L563 67L569 66L567 60L573 53L579 62L584 65L574 78L578 81L570 91L571 83L559 91L560 115L556 117L548 129L549 134L568 148L569 152L581 161L586 160L595 167L605 171L611 179ZM428 35L434 38L446 33L452 38L452 44L440 53L428 45L425 34L428 35ZM580 101L585 104L579 111L585 117L573 115L572 104L580 101ZM425 40L431 49L417 49L420 41L425 40Z' },
  QLD: { label: [744, 251], d: 'M988 496L979 501L964 499L950 506L951 516L940 518L936 524L934 517L922 509L910 506L890 507L878 519L684 519L684 437L611 437L611 179L614 182L636 189L641 200L659 210L669 209L680 203L683 191L689 183L694 166L694 154L700 139L696 121L698 111L695 108L696 98L701 89L698 81L707 71L698 69L707 52L711 37L712 27L719 20L726 27L729 37L729 50L738 53L734 64L743 71L747 96L745 102L752 121L755 123L768 114L773 124L789 135L787 141L790 161L792 165L791 177L803 191L809 208L806 225L814 233L812 242L817 248L833 257L840 255L846 268L861 272L865 279L868 275L876 286L871 285L871 292L884 303L890 320L893 334L904 345L901 337L904 332L908 338L917 344L916 336L923 347L922 363L924 368L940 383L946 383L953 396L962 403L968 416L973 417L974 430L981 435L978 445L980 467L979 474L987 486L988 496ZM983 402L985 410L977 431L976 421L977 415L982 409L983 402Z' },
  SA: { label: [558, 482], d: 'M684 656L683 655L683 766L676 766L669 762L662 751L653 742L651 736L656 727L647 707L641 701L644 696L642 692L635 698L615 701L621 692L624 676L618 669L613 659L608 677L603 688L596 686L583 691L587 680L597 680L599 672L597 660L609 642L606 635L612 632L606 616L606 624L597 632L592 646L577 653L571 657L558 678L561 683L554 681L548 673L542 652L534 645L531 633L520 633L515 620L521 619L504 603L493 606L484 600L470 602L453 590L445 587L436 590L420 589L392 592L392 437L611 437L684 437L684 519L684 656ZM602 699L601 702L609 702L614 706L602 708L596 712L580 712L577 703L595 699L602 699Z' },
  TAS: { label: [846, 949], d: 'M775 839L798 845L800 847L816 851L830 846L840 847L844 842L850 844L854 839L862 847L860 868L862 877L858 875L854 883L850 898L854 899L853 907L849 908L846 898L838 899L835 909L823 918L819 916L806 916L798 902L792 899L787 887L787 881L795 883L780 866L771 846L775 839ZM853 811L861 818L861 826L855 824L848 816L853 811Z' },
  VIC: { label: [750, 737], d: 'M902 751L890 759L861 760L844 767L827 782L810 785L817 787L815 796L808 787L803 789L801 782L790 779L795 775L788 771L782 778L776 775L784 769L781 762L770 767L774 769L758 778L745 788L721 776L713 776L702 772L697 777L683 766L683 655L684 656L698 661L709 658L718 665L722 677L726 672L741 677L742 688L746 692L759 699L775 714L781 712L781 706L795 706L799 709L814 711L821 710L828 713L848 708L854 712L859 732L902 751Z' },
  WA: { label: [226, 422], d: 'M392 133L392 437L392 592L368 603L350 608L335 609L319 608L308 616L287 625L279 627L272 632L269 644L259 654L249 655L248 652L229 653L224 656L222 651L217 653L205 650L174 653L162 659L160 666L145 668L136 675L133 680L116 684L97 684L75 678L66 668L58 664L54 665L50 658L51 642L58 646L67 636L66 618L69 606L68 591L56 569L50 547L51 532L47 521L41 513L40 506L31 494L30 483L27 473L17 455L10 448L13 441L16 452L22 453L24 446L16 439L12 429L20 431L20 441L25 436L26 446L33 446L33 433L19 412L17 402L12 394L12 384L21 369L21 349L18 343L25 326L31 322L30 341L36 341L43 323L62 314L73 303L90 293L95 288L97 292L104 289L106 293L120 290L128 283L144 280L153 272L162 275L178 271L196 263L205 255L210 248L215 234L229 223L226 216L225 200L228 194L239 185L246 174L248 183L259 206L260 191L267 197L263 184L258 182L264 171L268 170L275 175L280 173L280 151L285 150L286 143L296 150L292 139L296 136L302 141L305 137L298 129L300 125L320 123L322 112L334 114L339 109L337 104L342 102L346 108L349 106L359 114L364 122L373 128L369 140L380 130L392 133Z' },
};

export const ATLAS_CREDITS = 'Map outlines: Datamaps, MIT licence, copyright (c) 2012 Mark DiMarco. Typeface: Overpass, SIL Open Font Licence 1.1, copyright (c) 2021 The Overpass Project Authors.';
