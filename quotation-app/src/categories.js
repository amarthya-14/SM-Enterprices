// Equipment is shown in this order, grouped, like a system rather than a list. Speakers come first
// and the receiver after the subwoofers, the same order as the packages on the showcase site.
export const GROUPS = [
    ["Speakers", "Speakers"],
    ["In-Wall Speakers", "In-Wall Speakers"],
    ["SubWoofer", "Subwoofers"],
    ["AV Receiver", "AV Receiver"],
    ["Power Amplifier", "Amplification"],
    ["Projectors", "Projector"],
    ["Screen", "Screen"],
];
const RANK = new Map(GROUPS.map(([k], i) => [k, i]));
// Sort position of a catalogue category (unknown categories go last).
export const categoryRank = (category) => (RANK.has(category) ? RANK.get(category) : GROUPS.length);
