// <imports> written by `npm run imports`: do not edit this block
import { type KernelContest } from './state';
// </imports>
// The contested rules as data. Three sets were tried against each other (see docs/evaluation): races and stakes, contested
// sites, and both together with a finale. A match keeps the set it was started with.

const KERNEL_FLAT: readonly number[] = [500];

/** A: both sides race for one business per region; holding a region pays; taking one back costs a real share of the stake. */
export const CONTEST_RACES: KernelContest = {
  name: 'races', shared: false, lead: 0, keep: 1, income: [120], backing: [0], cap: KERNEL_FLAT, star: 1, ground: 0,
  push: 1, extra: null, owners: 1, ownerPrice: 1, ownerPay: 1.5, retake: 1.5
};
/** B: a site won by one side is closed to both until the chapter turns; wins and backing build influence, and a lead of two holds the region. */
export const CONTEST_SITES: KernelContest = {
  name: 'sites', shared: true, lead: 2, keep: 0.5, income: [120], backing: [400], cap: KERNEL_FLAT, star: 1, ground: 0.05,
  push: 1, extra: null, owners: 0, ownerPrice: 1, ownerPay: 1, retake: 1
};
/** C: both, and the stakes rise with every chapter. */
export const CONTEST_AUSTRALIA: KernelContest = {
  name: 'australia', shared: true, lead: 2, keep: 0.5, income: [120, 180, 260, 400], backing: [300, 400, 500, 700], cap: [500, 750, 1000, 1500], star: 2, ground: 0.05,
  push: 2, extra: [500, 800, 1100, 1600], owners: 3, ownerPrice: 1, ownerPay: 1.5, retake: 1
};
