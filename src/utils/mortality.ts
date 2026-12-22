import assert from "assert";
import { ExtrinsicMortality } from "../model";
import { MortalityData } from "../types";

/**
 * Decodes the era of a signed extrinsic, following sp_runtime::generic::Era.
 * A mortal era is two bytes: the first is part of the variant name ("Mortal165"),
 * the second is its value.
 *
 * @param blockHeight - Block that included the extrinsic, always inside the era
 * @returns undefined for an unsigned extrinsic
 */
export function decodeMortality(
    signature: { signedExtensions: unknown } | undefined,
    blockHeight: number,
): MortalityData | undefined {
    if (!signature) return undefined;

    const era = (signature.signedExtensions as { checkMortality?: { __kind: string; value?: unknown } }).checkMortality;
    if (era?.__kind === "Immortal") return { mortality: ExtrinsicMortality.IMMORTAL };

    const firstByte = era?.__kind.match(/^Mortal(\d+)$/)?.[1];
    assert(era && firstByte && typeof era.value === "number", `Unknown extrinsic mortality: ${JSON.stringify(era)}`);

    const encoded = Number(firstByte) | (era.value << 8);
    const period = 2 << (encoded & 0b1111);
    const phase = (encoded >> 4) * Math.max(period >> 12, 1);
    const validFromBlock = Math.floor((Math.max(blockHeight, phase) - phase) / period) * period + phase;

    return {
        mortality: ExtrinsicMortality.MORTAL,
        mortalityPeriod: period,
        validFromBlock,
        validToBlock: validFromBlock + period - 1,
    };
}
