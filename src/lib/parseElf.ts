import fs from "fs";

export interface ElfCheckResult {
    file: string;
    aligned: boolean;
    alignment: number;
}

export function checkElfAlignment(path: string): ElfCheckResult {
    const buffer = fs.readFileSync(path);

    // ELF magic check
    if (buffer[0] !== 0x7F || buffer[1] !== 0x45) {
        throw new Error(`${path} is not an ELF file`);
    }

    const is64 = buffer[4] === 2; // ELFCLASS64

    // Program header offset
    const phoff = is64
        ? buffer.readBigUInt64LE(0x20)
        : BigInt(buffer.readUInt32LE(0x1C));

    const phentsize = is64
        ? buffer.readUInt16LE(0x36)
        : buffer.readUInt16LE(0x2A);

    const phnum = is64
        ? buffer.readUInt16LE(0x38)
        : buffer.readUInt16LE(0x2C);

    let alignment = 0;

    for (let i = 0; i < phnum; i++) {
        const offset = Number(phoff) + i * phentsize;

        const type = is64
            ? buffer.readUInt32LE(offset)
            : buffer.readUInt32LE(offset);

        // Type 1 = LOAD
        if (type === 1) {
            alignment = Number(
                is64
                    ? buffer.readBigUInt64LE(offset + 0x20) // p_align
                    : buffer.readUInt32LE(offset + 0x14)
            );
            break;
        }
    }

    return {
        file: path,
        aligned: alignment >= 16384,
        alignment,
    };
}
