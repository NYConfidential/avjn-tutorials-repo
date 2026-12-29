/** The most swatches in a group: five rows of two, so that an open group fits on a phone. */
const MOST = 10;

/** As many of a list as fit, picked evenly from its lightest to its deepest. */
const evenly = (all: string[]) =>
    all.length <= MOST ? all : Array.from({ length: MOST }, (_, i) => all[Math.round((i * (all.length - 1)) / (MOST - 1))]);

/** The base colors, by family, each running from light to dark. */
export const COLOR_GROUPS: readonly { name: string; colors: string[] }[] = [
    ["Whites", "ffffff f8f9fa"],
    ["Grays", "f2f3f4 e5e7e9 d5d7db c3c6cb b0b4bb 9da2a9 8c9098 7a7e86 696d74 585c62 4b4d52 3e4044 313336 222426"],
    ["Yellows", "fffde5 fffac2 fff69a fff06b ffe93b ffe000 ffd500 fac500 ebb300 d69f00 ba8800 9a7000 7a5800 5a4000"],
    ["Oranges", "fdf0e7 f9e2d1 f3cfb5 ebbb98 e1a678 d3905c c37d44 b06b30 9a5b24 844c19 6b4220 573820 482b14 361c05"],
    ["Pinks and Reds", "feeeef fbdfe0 f5cbcd eeb5b8 e59ea3 d7888e c7757c b3636a 9d545a 87454b 6e3d41 593537 49282b 37191c"],
    ["Greens", "ecf6ee daecde c3e0c9 aad2b4 90c39c 77b287 62a174 508e62 427b53 356945 32573d 2d4834 213a28 112919"],
    ["Teals", "e9f5f9 d4ecf2 b9dfe8 9dd0dd 7dc0d1 60afc2 469eb2 308b9f 23798b 176677 215561 22464f 153941 052830"],
    ["Blues", "ebf3fe d9e8fc c2d9f7 aac9f1 90b7ea 78a4dd 6492ce 5280bb 446ea4 375d8d 334f72 2d415c 21344c 12243a"],
    ["Purples", "f5f0fc ebe2f8 ddd0f2 cdbdeb bda8e2 ad93d4 9d80c4 8e6daf 7e5c97 6d4c80 5a4268 4a3854 3a2c47 261e38"],
    ["Blacks", "3f4a59 2b3440 151a21 000000"],
].map(([name, list]) => ({ name, colors: evenly(list.split(" ")).map((hex) => `#${hex}`) }));
