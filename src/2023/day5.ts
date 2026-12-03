import { groupBy } from 'lodash';
import { day5Input } from './day5Input';

const testInput = `seeds: 79 14 55 13

seed-to-soil map:
50 98 2
52 50 48

soil-to-fertilizer map:
0 15 37
37 52 2
39 0 15

fertilizer-to-water map:
49 53 8
0 11 42
42 0 7
57 7 4

water-to-light map:
88 18 7
18 25 70

light-to-temperature map:
45 77 23
81 45 19
68 64 13

temperature-to-humidity map:
0 69 1
1 0 69

humidity-to-location map:
60 56 37
56 93 4`;

console.log('\x1Bc');
console.log('\n\n\n\n\n\n\nnew run \n\n\n\n\n');

const into2s = (n: number[]): [number, number][] => {
    const result = [];
    for (let i = 0; i < n.length; i += 2) {
        result.push([n[i], n[i + 1]]);
    }
    return result;
};

const run1 = (input: string) => {
    const [seedLine, ...roughMaps] = input.split('\n\n');
    const seeds = seedLine
        .split(':')[1]
        .trim()
        .split(' ')
        .map((x) => parseInt(x, 10));

    const seedRanges = into2s(seeds);
    const maps = [];

    roughMaps.forEach((map) => {
        const [mapNameRought, ...mapLinesRough] = map.split('\n');
        const mapName = mapNameRought.split(' ')[0].trim();
        const mapNameClean = mapName.replace(/-to-/g, 'To');
        const mapLines = mapLinesRough.map((line) => line.split(' ').map((x) => parseInt(x, 10)));
        mapLines.forEach((line) => {
            maps.push({
                source: mapNameClean.split('To')[0],
                target: mapNameClean.split('To')[1],
                sourceStart: line[1],
                sourceEnd: line[1] + line[2],
                destinationStart: line[0],
                destinationEnd: line[0] + line[2],
                range: line[2],
            });
        });
    });
    const mapsBySource = groupBy(maps, (x) => x.source);

    // Inclusive [lo, hi] ranges of tracer values still in play.
    let ranges: [number, number][] = seedRanges
        .filter(([, length]) => length > 0)
        .map(([start, length]) => [start, start + length - 1]);

    let currentCat = 'seed';
    for (;;) {
        const foundMaps = mapsBySource[currentCat] ?? [];
        if (foundMaps.length === 0) break;
        currentCat = foundMaps[0].target;

        // Between consecutive cuts every value matches the same maps, so the
        // first match for a piece's start is the first match for all of it.
        // sourceEnd is inclusive, like the brute-force check it replaces.
        const cuts = [...new Set(foundMaps.flatMap((m) => [m.sourceStart, m.sourceEnd + 1]))]
            .filter((c) => !Number.isNaN(c))
            .sort((a, b) => a - b);

        const next: [number, number][] = [];
        for (const [lo, hi] of ranges) {
            let pieceStart = lo;
            for (const cut of cuts) {
                if (cut <= pieceStart) continue;
                if (cut > hi) break;
                next.push(shiftPiece(foundMaps, pieceStart, cut - 1));
                pieceStart = cut;
            }
            next.push(shiftPiece(foundMaps, pieceStart, hi));
        }
        ranges = next;
    }

    // Each piece moved by a constant offset, so its lowest value is still its start.
    return ranges.length === 0 ? undefined : Math.min(...ranges.map(([lo]) => lo));
};

const shiftPiece = (foundMaps, lo: number, hi: number): [number, number] => {
    const map = foundMaps.find((m) => m.sourceStart <= lo && lo <= m.sourceEnd);
    if (!map) return [lo, hi];
    const offset = map.destinationStart - map.sourceStart;
    return [lo + offset, hi + offset];
};

const results = run1(testInput);
console.log('🚀 ~ file: day5.ts:105 ~ results:', results);

const results2 = run1(day5Input);
console.log('🚀 ~ file: day5.ts:105 ~ results2:', results2);
