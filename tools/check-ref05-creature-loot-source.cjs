'use strict';
// REF05: conferência somente leitura das tabelas de nível, loot e corpo das criaturas no ACD.EXE.
// Transcrição para Node do leitor PKLITE já usado no projeto (tmp/stonekeep-review/read-exe-tables.py).
// Não executa, altera nem copia o original. Uso:
//   node tools/check-ref05-creature-loot-source.cjs <ACD.EXE> <ExeUnpacker.cpp do OpenTESArena> [saida.json]
const fs = require('fs'), assert = require('assert'), crypto = require('crypto'), path = require('path');
const [exePath, unpackerPath, outPath] = process.argv.slice(2);
assert(exePath && unpackerPath, 'informe ACD.EXE e ExeUnpacker.cpp');
// Keep even an accidental output argument from changing either research input or
// any file in the source executable directory. Resolve links before comparing.
if (outPath) {
    const sourceFile = fs.realpathSync(exePath), helperFile = fs.realpathSync(unpackerPath);
    const outputFile = fs.existsSync(outPath) ? fs.realpathSync(outPath) : path.join(fs.realpathSync(path.dirname(path.resolve(outPath))), path.basename(outPath));
    const relative = path.relative(path.dirname(sourceFile), outputFile);
    assert(relative.startsWith('..' + path.sep) || path.isAbsolute(relative), 'grave a saída fora do diretório do executável original');
    assert(outputFile.toLowerCase() !== helperFile.toLowerCase(), 'a saída não pode sobrescrever ExeUnpacker.cpp');
    if (fs.existsSync(outputFile)) {
        const target = fs.statSync(outputFile);
        for (const input of [sourceFile, helperFile]) {
            const source = fs.statSync(input);
            assert(target.dev !== source.dev || target.ino !== source.ino, 'a saída não pode ser um vínculo para um insumo');
        }
    }
}
const sha = buffer => crypto.createHash('sha256').update(buffer).digest('hex');
const EXE_SHA = '40dfed48a66154feeda2dc33b9549570b4392874750101f264e7de25ece98a7d';
const UNPACKED_SHA = '8999c88aef7a55c7d45b0da7383457b2d81e1824509036a8f9032be80ae981ca';

function unpack(exe, source) {
    const trees = [1, 2].map(group => {
        const table = {};
        let i = 0;
        for (const m of source.matchAll(new RegExp('constexpr bool Duplication' + group + '_(\\w+)\\[\\] = \\{ ([^}]+) \\}', 'g'))) {
            table[m[2].split(',').map(v => v.trim() === 'true' ? '1' : '0').join('')] = group === 1 ? (i < 11 ? i + 2 : i + 1) : i;
            i++;
        }
        return table;
    });
    const src = exe.subarray(752), out = [];
    let pos = 2, word = src.readUInt16LE(0), used = 0;
    const byte = () => src[pos++];
    const bit = () => {
        const value = (word >> used) & 1;
        if (++used === 16) { used = 0; word = byte(); word |= byte() << 8; }
        return value;
    };
    const code = table => {
        let key = '';
        while (!(key in table)) { key += bit(); assert(key.length < 32, 'código PKLITE inválido'); }
        return [key, table[key]];
    };
    for (;;) {
        if (!bit()) { out.push(byte() ^ (16 - used)); continue; }
        let [key, count] = code(trees[0]);
        if (key === '011100') {
            const value = byte();
            if (value === 254) continue;
            if (value === 255) break;
            count = value + 25;
        }
        const high = count === 2 ? 0 : code(trees[1])[1];
        const distance = byte() | (high << 8);
        assert(distance > 0 && distance <= out.length);
        for (let i = 0; i < count; i++) out.push(out[out.length - distance]);
    }
    return Buffer.from(out);
}

// Controles: wiki local Arena_Monsters (UESP), páginas do PDF.
// [PDF, % ouro, ouro mínimo, % mágico/poção, % item comum, % arma/armadura mágica, vida mín., vida máx.]; null = fonte não informa.
const controls = {
    'Goblin': [6, 19, 2, null, 25, null, 1, 8], 'Lizard Man': [13, 23, 2, null, 25, null, 10, 20],
    'Orc': [16, 25, 4, 15, 50, 5, 15, 40], 'Minotaur': [15, 25, 6, 20, 25, null, 30, 60],
    'Spider': [20, 16, 6, null, null, null, 40, 70], 'Ghoul': [5, 24, 7, null, 5, null, 45, 75],
    'Zombie': [26, 25, 9, null, null, null, 70, 90], 'Homonculus': [8, 16, 13, 90, null, null, 90, 120],
    'Ice Golem': [9, 9, 14, null, null, null, 150, 200], 'Stone Golem': [21, 9, 15, null, null, null, 175, 250],
    'Iron Golem': [10, 9, 16, null, null, null, 200, 300], 'Fire Daemon': [3, 19, 17, 75, 50, 50, 225, 350],
    'Medusa': [14, 9, 18, 60, 90, null, 250, 400], 'Vampire': [23, 5, 19, 40, 50, 85, null, null],
    'Lich': [12, 9, 20, 90, 90, 90, null, null]
};

const exe = fs.readFileSync(exePath);
assert.strictEqual(sha(exe), EXE_SHA, 'ACD.EXE diferente do já documentado');
const data = unpack(exe, fs.readFileSync(unpackerPath, 'latin1'));
assert.strictEqual(sha(data), UNPACKED_SHA, 'descompactação diferente da já documentada');

const names = [];
for (let i = 0, at = 0x36DBE; i < 23; i++) {
    const end = data.indexOf(0, at);
    names.push(data.toString('latin1', at, end));
    at = end + 1;
}
const hex = n => '0x' + n.toString(16).toUpperCase();
const loot = (base, i) => [...data.subarray(base + i * 4, base + i * 4 + 4)];
const net = c => Math.round(c * (100 - c) / 100);

function lootAlignment(base) {
    const result = { ratRecord: hex(base), itemColumns: { match: 0, total: 0 }, goldRaw: { match: 0, total: 0 }, goldNet: { match: 0, total: 0 }, differences: [] };
    names.forEach((name, i) => {
        const c = controls[name];
        if (!c) return;
        const bytes = loot(base, i);
        [3, 4, 5].forEach((field, column) => {
            if (c[field] === null) return;
            result.itemColumns.total++;
            if (bytes[column + 1] === c[field]) result.itemColumns.match++;
            else result.differences.push(`${name} coluna ${column + 1}: fonte ${c[field]}, byte ${bytes[column + 1]}`);
        });
        result.goldRaw.total++; result.goldNet.total++;
        if (bytes[0] === c[1]) result.goldRaw.match++;
        if (net(bytes[0]) === c[1]) result.goldNet.match++;
        else result.differences.push(`${name} ouro: fonte ${c[1]}%, byte ${bytes[0]}, c*(100-c)/100=${net(bytes[0])}%`);
    });
    return result;
}

function levelAlignment(base, add) {
    const differences = [];
    let match = 0;
    for (const name of Object.keys(controls)) {
        const level = data[base + names.indexOf(name)];
        if (level + add === controls[name][2]) match++;
        else differences.push(`${name}: fonte ${controls[name][2]}, cálculo ${level + add}`);
    }
    return { ratRecord: hex(base), minimumGold: add ? 'byte+1' : 'byte', match, total: Object.keys(controls).length, differences };
}

let hpMatch = 0, hpTotal = 0;
names.forEach((name, i) => {
    const c = controls[name];
    if (!c || c[6] === null) return;
    hpTotal++;
    if (data.readUInt16LE(0x3E6B2 + i * 4) === c[6] && data.readUInt16LE(0x3E6B4 + i * 4) === c[7]) hpMatch++;
});

const LOOT = 0x37609, LEVEL = 0x3E66A, NO_CORPSE = 0x3E622;
const report = {
    exe: { sha256: EXE_SHA, bytes: exe.length, unpackedSha256: UNPACKED_SHA, unpackedBytes: data.length, version: data.toString('latin1', data.indexOf('ARENA CD-ROM V'), data.indexOf('ARENA CD-ROM V') + 18) },
    offsets: 'relativos à imagem descompactada, sem cabeçalho MZ',
    hitPointControl: { offset: '0x3E6B2', match: hpMatch, total: hpTotal },
    lootAlignment: [lootAlignment(0x37605), lootAlignment(LOOT)],
    levelAlignment: [levelAlignment(0x3E669, 1), levelAlignment(0x3E669, 0), levelAlignment(LEVEL, 1), levelAlignment(LEVEL, 0)],
    // Narrow checks for boundaries already claimed in the author's annex.
    // Values only: this does not execute or reconstruct the game's draw logic.
    layoutControls: {
        lootPrefix: { offset: '0x37605', bytes: loot(0x37605, 0), firstNamedCreatureOffset: hex(LOOT) },
        levels: { scaleStart: '0x3E63A', scaleCount: 24, scaleElementBytes: 2, scaleEndExclusive: hex(0x3E63A + 24 * 2), lastScale: data.readUInt16LE(0x3E668), precedingByteOffset: '0x3E669', precedingByte: data[0x3E669], start: hex(LEVEL), count: 24, endExclusive: hex(LEVEL + 24) },
        noCorpse: { start: hex(NO_CORPSE), count: 24, endExclusive: hex(NO_CORPSE + 24) }
    },
    creatures: names.map((name, i) => ({ index: i, name, lootOffset: hex(LOOT + i * 4), lootBytes: loot(LOOT, i), levelOffset: hex(LEVEL + i), levelByte: data[LEVEL + i], noCorpseOffset: hex(NO_CORPSE + i), noCorpseByte: data[NO_CORPSE + i] }))
};
const text = JSON.stringify(report, null, 2).replace(/\[\s+([\d,\s]+?)\s+\]/g, (m, v) => '[' + v.replace(/\s+/g, ' ') + ']') + '\n';
if (outPath) fs.writeFileSync(outPath, text);
console.log(text);
