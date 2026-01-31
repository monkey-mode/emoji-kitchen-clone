const fs = require('fs');

// Read the clean decoded text file
const content = fs.readFileSync('decoded_numbers.txt', 'utf8');

// Data structures
const emojis = new Map(); // index -> emoji string
const categories = []; // { name, startIndex }
const connectivity = new Map(); // index -> Set<index>

// --- Parsing Logic ---

// 1. Parse Emojis
// Block format:
// emojis {
//   emoji: "😀"
//   index: 1
// }
const emojiRegex = /emojis {\s+emoji: "(.*?)"\s+index: (\d+)\s+}/g;
let match;
while ((match = emojiRegex.exec(content)) !== null) {
    const rawOctal = match[1]; 
    const id = parseInt(match[2]);
    const emojiStr = decodeProtoOctal(rawOctal);
    emojis.set(id, emojiStr);
}

// 2. Parse Categories
// Block format:
// categories {
//   name: "Smileys and emotions"
//   startIndex: 165
// }
const categoryRegex = /categories {\s+name: "(.*?)"\s+startIndex: (\d+)\s+}/g;
while ((match = categoryRegex.exec(content)) !== null) {
    categories.push({
        name: match[1],
        startIndex: parseInt(match[2])
    });
}

// 3. Parse Connectivity
console.log('Parsing connectivity...');
// We split by 'connectivity {' to handle the blocks easier than regexing across thousands of lines
const connectivityBlocks = content.split('connectivity {');

// Skip the first chunk which is before the first connectivity block
for (let i = 1; i < connectivityBlocks.length; i++) {
    const block = connectivityBlocks[i];
    
    // Extract left index
    const leftMatch = block.match(/left_emoji_index: (\d+)/);
    if (!leftMatch) continue;
    
    const leftId = parseInt(leftMatch[1]);
    
    // Extract all right indexes
    // They appear as "right_emoji_indexes: 123" multiple times
    const rightMatches = block.matchAll(/right_emoji_indexes: (\d+)/g);
    
    if (!connectivity.has(leftId)) {
        connectivity.set(leftId, new Set());
    }
    const set = connectivity.get(leftId);
    
    for (const rm of rightMatches) {
        set.add(parseInt(rm[1]));
    }
}

// --- Helpers ---

function decodeProtoOctal(str) {
    // Decode octal escapes like \360\237...
    const buffer = [];
    let i = 0;
    while (i < str.length) {
        if (str[i] === '\\') {
            const next3 = str.substring(i+1, i+4);
            if (/^[0-7]{3}$/.test(next3)) {
                buffer.push(parseInt(next3, 8));
                i += 4;
                continue;
            }
            // Simple escapes
            const char = str[i+1];
            if (char === 'n') buffer.push(10);
            else if (char === 'r') buffer.push(13);
            else if (char === 't') buffer.push(9);
            else if (char === '\\') buffer.push(92);
            else if (char === '"') buffer.push(34);
            else if (char === '\'') buffer.push(39);
            else {
                // If unknown escape, keep literal
                buffer.push(92); // push backslash
                i++;
                continue;
            }
            i += 2;
        } else {
            buffer.push(str.charCodeAt(i));
            i++;
        }
    }
    return Buffer.from(buffer).toString('utf8');
}

// --- Post-Processing ---

console.log('Symmetrizing graph...');

// 1. Symmetrize Graph
connectivity.forEach((partners, me) => {
    partners.add(me); // Allow self-mix
    for (const partner of partners) {
        if (!connectivity.has(partner)) {
            connectivity.set(partner, new Set());
        }
        connectivity.get(partner).add(me);
    }
});

// 2. Build Category Structure
// OFFICIAL_CATEGORIES = [ { id, name, icon, emojis: [] } ]
const definedCategories = [
    { name: 'Smileys and emotions', icon: '🙂' },
    { name: 'People', icon: '👋' },
    { name: 'Animals and nature', icon: '🐻' },
    { name: 'Food and drink', icon: '🍔' },
    { name: 'Travel and places', icon: '🚗' },
    { name: 'Activities and events', icon: '🎉' },
    { name: 'Objects', icon: '💡' },
    { name: 'Symbols', icon: '❤️' },
];

const processedCategories = definedCategories.map((def, idx) => {
    // Try to find the category in the parsed data
    // exact match for now
    const parsedCat = categories.find(c => c.name === def.name);
    // If not found, fallback or use 0, but hopefully it matches.
    const startIndex = parsedCat ? parsedCat.startIndex : (idx === 0 ? 0 : 99999);
    
    return {
        ...def,
        id: def.name.toLowerCase().replace(/ /g, '_'),
        startIndex: startIndex,
        emojis: []
    };
});

// Sort to determine ranges
processedCategories.sort((a, b) => a.startIndex - b.startIndex);

// Assign emojis to categories
console.log('Assigning categories...');
for (const [id, emoji] of emojis) {
    // Find correct category based on ranges
    let targetCat = processedCategories[processedCategories.length - 1];
    for (let i = 0; i < processedCategories.length - 1; i++) {
        if (id >= processedCategories[i].startIndex && id < processedCategories[i+1].startIndex) {
            targetCat = processedCategories[i];
            break;
        }
    }
    
    // Strip VS16
    const cleanEmoji = emoji.replace(/\uFE0F/g, '');
    targetCat.emojis.push(cleanEmoji);
}

// 3. Build Connectivity Map (String -> String[])
console.log('Building combination map...');
const validCombinations = {};

for (const [leftId, rightIndices] of connectivity) {
    const leftEmoji = emojis.get(leftId);
    if (!leftEmoji) continue;
    
    const cleanLeft = leftEmoji.replace(/\uFE0F/g, '');
    const partners = [];
    
    for (const rId of rightIndices) {
        const rightEmoji = emojis.get(rId);
        if (rightEmoji) {
            partners.push(rightEmoji.replace(/\uFE0F/g, ''));
        }
    }
    
    validCombinations[cleanLeft] = partners;
}

// --- Output Generation ---

const output = `// Auto-generated by parse_emojis.js from decoded_numbers.txt
// Do not edit manually

export const OFFICIAL_CATEGORIES = ${JSON.stringify(processedCategories.map(c => ({
    id: c.id,
    name: c.name,
    icon: c.icon,
    emojis: c.emojis
})), null, 2)};

export const VALID_COMBINATIONS: Record<string, string[]> = ${JSON.stringify(validCombinations, null, 2)};
`;

fs.writeFileSync('src/lib/known_emojis.ts', output);

console.log(`Parsed ${emojis.size} emojis.`);
console.log(`Generated ${processedCategories.length} categories.`);
console.log(`Sample: Grinning Face (ID 1) has ${validCombinations['😀']?.length} partners.`);
console.log(`Wrote to src/lib/known_emojis.ts`);
