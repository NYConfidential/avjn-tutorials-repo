/** A ready-made gradient with a name. */
export interface Preset {
    name: string;
    colors: string[];
}

/** "Name:from-to" or "Name:from-middle-to", in hex without the #, a line each way around the color wheel. */
const read = (list: string): Preset[] =>
    list
        .trim()
        .split(/\s*[,\n]\s*/)
        .filter(Boolean)
        .map((entry) => {
            const [name, colors] = entry.split(":");
            return { name, colors: colors.split("-").map((hex) => `#${hex}`) };
        });

/** More themes for each theme and number of colors. The light ones are pale to bright, the dark ones deep. */
export const PRESETS = {
    light: {
        2: read(`
            Peony:ffd6dc-ff9aa8, Coral:ffd0c2-ff8a73, Flamingo:ffc2d1-ffab91, Watermelon:ff8a8a-ffd3c4,
            Peach:ffe0cc-ffb38a, Apricot:ffd8a8-ffa94d, Tangerine:ffc078-ff8c42, Papaya:ffe3b3-ff9e7a,
            Honey:fff0b3-ffc94d, Butter:fffbe0-ffe680, Lemonade:fff59d-ffd1c1, Daffodil:fff176-c5e86c,
            Pear:f1f8c9-c6e377, Lime:e6ff9e-9be15d, Pistachio:e4f5d4-b5dd9a, Fern:c8f0b0-72c472,
            Clover:d4fbd4-86e3a0, Jade:c6f6e0-6fd8b2, Seafoam:d9fff2-9be7d8, Lagoon Mist:b8f2ea-5fd3c6,
            Turquoise:ccfbf7-6ee7e0, Pool:cff9ff-7ddff0, Glacier:e3faff-b0e5f7, Sky Blue:d6efff-90cdf9,
            Cornflower:d9e8ff-9dbdf7, Periwinkle:e2ebff-adc6ff, Denim:cbdcf5-8fb0e6, Cloud:f4f8fc-d7e3f0,
            Linen:faf6ef-e9ddc9, Latte:f3e6d8-d3b597, Pebble:eceff1-c3ccd3, Silver:f7f7f8-cfd4da
        `),
        3: read(`
            Rosebud:ffd6dc-ffb3bd-ffe5cf, Grapefruit:ff9a9e-ffb199-ffd8a8, Berry Cream:ffc2d1-ffe0e6-fff4e6,
            Ember:ff8a73-ffab6b-ffd36b, Sherbet:ffafa0-ffd39b-fff3a8, Peach Melba:ffd0c2-ffe0b8-fff1cc,
            Marigold:ff9e57-ffc35c-ffe66d, Sunbeam:ffd86b-fff08a-fffbd1, Citrus:ffb347-ffe45e-c8ec6a,
            Meadow Walk:fff3a0-d4f08c-9fe3a1, Spring Leaf:f4ffc7-c9f2a6-9fe8bf, Avocado:eef5b8-c3df82-8fc77a,
            Mojito:e8ffd0-b9f5c4-a3ecdc, Mint Tea:d4f7e2-c2f2ee-d6efff, Rainforest:b5e8a0-7fd6a8-5ec8c0,
            Lagoon Light:c6f6e0-9be7e4-9ed8f7, Caribbean:8ee3c8-6fd6e8-7ab8f5, Surf:e0fbfc-a8e6f0-8ec5f4,
            Breeze:f0fdff-ccefff-c9dcff, Clear Sky:e8f4ff-bfe0ff-9ac4fa, Horizon:9dbdf7-bfe3f5-ffeec2,
            Daybreak:b8d4ff-ffe0d1-ffd3a5, Sunset Beach:8fd0f4-ffd59e-ff9a8b, Tropic:ffe57a-8fe3b0-6cc9f0,
            Parrot:ff9c8a-ffe066-86df8f, Rainbow:ffadad-fdffb6-9bf6ff, Pastel Candy:ffd6e0-fff5ba-c4f7d4,
            Gelato:ffe5d9-e8f7c8-c8ebff, Lychee:fff0f0-ffe3d8-f6ffd9, Vanilla:fffaf0-fff0c9-ffe1c2,
            Wheat:fbf3d5-efdfae-ddc58f, Desert:f6e2c3-ecc19c-d99e82, Cappuccino:f7ede2-e3cdb5-c9a889,
            Olive Grove:f1f0c8-d5d99b-aebf7a, Sage:eef3ea-cfdfc9-a9c4a6, Harbor:e4ecf2-c2d6e4-9bbbd4,
            Mist:f5f7fa-e1e8ef-c9d5e3, Pearl:fff8f6-f3f4f6-eaf3fb, Stone:efece8-d9d4cd-bfb8ae,
            Morning Frost:ffffff-e5f4fb-d2e9e4
        `),
    },
    dark: {
        2: read(`
            Garnet:5c1a22-2a0e13, Cherry Cola:6e1f2b-2b1512, Brick:7a2e1f-33140f, Rust:8a3b16-3a1a0c,
            Copper:7c4a1e-2e1b0e, Bronze:6b4e16-2a1f0a, Old Gold:7a6212-2f2607, Mustard Dusk:6f5d10-1f2410,
            Moss:47561a-1a220c, Olive Night:3f4a1c-15190d, Pine Needle:1f4d2b-0b1f12, Emerald:0f5c3d-07261a,
            Malachite:0d6650-0a2b2a, Deep Jade:0f5f5a-0a2326, Petrol:0b5563-08222b, Abyss:0a4a5e-06131c,
            Marine:0d4f73-0a1f33, Cobalt:173f7a-0b1836, Sapphire:1d3f8f-0d1b3d, Midnight Blue:16244a-090d1c,
            Ink Well:1b2a44-0b0f17, Steel:34465c-161d27, Gunmetal:2f3a45-12171c, Graphite:33363d-141518,
            Charcoal Smoke:3a3a3a-171717, Mocha:4a3426-1d130d, Cocoa:5a3a28-22150e, Walnut:4d3b2a-1b140e,
            Ash Rose:5b343a-23171a, Burnt Sienna:743421-261a12, Storm:25384a-101820, Onyx:222831-07090c
        `),
        3: read(`
            Volcano:6d1b1b-7a3310-3b1408, Red Rock:7a2323-6a3a1c-33200f, Campfire:801f14-8a4a10-4a3a08,
            Autumn:6e2a1a-6b4a12-33401a, Harvest:7a4a10-5f5a12-2f4018, Amber Night:8a5a0c-4f3408-1c1406,
            Safari:6a5418-46501c-1f3320, Jungle:3f5212-1f5a2a-0b3a30, Deep Forest:1f5b36-134032-0b1f22,
            Northern Lights:0b4f3a-0d6370-12315e, Reef:0f6b52-0c5a70-0b2f55, Kelp:2e4a1f-174a3c-0a2c38,
            Peacock:0e5f4f-0b4f6c-1b2f6b, Deep Sea:0a5566-0b3558-0a1430, Trench:083d4a-0a2540-05080f,
            Twilight Blue:2a4a7f-1d2f5c-101731, Blue Hour:0e5a80-1d3f8f-101a3a, Galaxy:16327a-0f1f4a-05070f,
            Night Flight:1f3a5f-14213d-000000, Nordic:2c4a5a-233447-15191f, Slate Cliff:405064-2b3442-181c24,
            Thunder:3b4652-252b33-101215, Basalt:3d3f44-26272b-0e0f11, Espresso Shot:4b2f1f-2e1d14-120b07,
            Spice Market:7a2f16-6b4310-3a2510, Canyon:8a3a24-5e2f22-2a1a18, Ruby Night:6b1426-3a1018-12080b,
            Koi:8a3012-6b5410-0e3f4a, Lantern:7a1f1f-8a5a0c-1f2a44, Oasis:6b4a16-1f5a46-0b3350,
            Tidepool:123a5c-0f5a5a-2c4a1a, Aurora:14532d-0e7490-1e3a8a, Firefly:101a2e-1f4030-5a5212,
            Vineyard:4a1620-4a3318-1f2e16, Orchard:5c2416-4f4a12-163c24, Rainstorm:1e3448-2a4a52-3a4a3a,
            Harbor Night:0f2438-1c3f52-4a3a2a, Smolder:2a1410-6a2410-20100c, Glacier Cave:0b2a3a-155e75-0f2f2a,
            Obsidian:1c1f26-111318-000000
        `),
    },
};
