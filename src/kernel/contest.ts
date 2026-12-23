// <imports> written by `npm run imports`: do not edit this block
import { type KernelContest } from './state';
// </imports>
// The contested rules as data. Three sets were tried against each other (see docs/evaluation): races and stakes, contested
// sites, and both together with a finale. A match keeps the set it was started with.

const KERNEL_FLAT: readonly number[] = [500];

/** A: both sides race for one business per region; holding a region pays; taking one back costs a real share of the stake. */
export const CONTEST_RACES: KernelContest = {
  name: 'races', shared: false, lead: 0, keep: 1, income: [120], backing: [0], cap: KERNEL_FLAT, star: 1, ground: 0,
  push: 1, once: true, extra: null, owners: 1, ownerPrice: 1, ownerPay: 1.5, retake: 1.5, decide: [400]
};
/** B: a site won by one side is closed to both until the chapter turns; wins and backing build influence, and a lead of two holds the region. */
export const CONTEST_SITES: KernelContest = {
  name: 'sites', shared: true, lead: 2, keep: 0.5, income: [120], backing: [400], cap: KERNEL_FLAT, star: 1, ground: 0.05,
  push: 1, once: true, extra: null, owners: 0, ownerPrice: 1, ownerPay: 1, retake: 1, decide: [400]
};
/** C: both, and the stakes rise with every chapter. Backing a region costs a little less than one pays in a night. */
export const CONTEST_AUSTRALIA: KernelContest = {
  name: 'australia', shared: true, lead: 2, keep: 0.5, income: [600, 800, 1100, 1450], backing: [500, 700, 950, 1250], cap: [400, 600, 900, 1250], star: 2, ground: 0.05,
  push: 2, once: true, extra: [600, 1100, 1800, 2500], owners: 3, ownerPrice: 1, ownerPay: 1.5, retake: 1, decide: [400, 600, 800, 1100]
};
