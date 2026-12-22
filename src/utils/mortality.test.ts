import { EXTRINSICS, processorExtrinsic } from "../__fixtures__/extrinsics";
import { ExtrinsicMortality } from "../model";
import { decodeMortality } from "./mortality";

const signatureWithEra = (era: unknown) => ({ signedExtensions: { checkMortality: era } });

// Encoded bytes [165, 2] of Era::mortal(64, 42), from the sp-runtime tests.
const PERIOD_64_PHASE_42 = signatureWithEra({ __kind: "Mortal165", value: 2 });

describe("decodeMortality", () => {
    it("reports an immortal era without a period or block range", () => {
        expect(decodeMortality(signatureWithEra({ __kind: "Immortal" }), 1000)).toEqual({
            mortality: ExtrinsicMortality.IMMORTAL,
        });
    });

    it.each([
        ["first block of the era", 106],
        ["middle of the era", 140],
        ["last block of the era", 169],
    ])("finds the same range for a transaction included in the %s", (_, height) => {
        expect(decodeMortality(PERIOD_64_PHASE_42, height)).toEqual({
            mortality: ExtrinsicMortality.MORTAL,
            mortalityPeriod: 64,
            validFromBlock: 106,
            validToBlock: 169,
        });
    });

    it("moves to the next era one block after the last block", () => {
        expect(decodeMortality(PERIOD_64_PHASE_42, 170)).toMatchObject({ validFromBlock: 170, validToBlock: 233 });
    });

    it("scales the phase of periods above 4096", () => {
        // Encoded bytes [78, 156] of Era::mortal(32768, 20000), from the sp-runtime tests.
        expect(decodeMortality(signatureWithEra({ __kind: "Mortal78", value: 156 }), 20001)).toEqual({
            mortality: ExtrinsicMortality.MORTAL,
            mortalityPeriod: 32768,
            validFromBlock: 20000,
            validToBlock: 52767,
        });
    });

    it("decodes real mortal and immortal transactions", () => {
        const transfer = decodeMortality(processorExtrinsic(EXTRINSICS.transfer).signature, EXTRINSICS.transfer.height);
        expect(transfer!.mortality).toBe(ExtrinsicMortality.MORTAL);
        expect(transfer!.validFromBlock).toBeLessThan(EXTRINSICS.transfer.height);
        expect(transfer!.validToBlock).toBeGreaterThanOrEqual(EXTRINSICS.transfer.height);

        const remark = processorExtrinsic(EXTRINSICS.immortalRemark);
        expect(decodeMortality(remark.signature, EXTRINSICS.immortalRemark.height)).toEqual({
            mortality: ExtrinsicMortality.IMMORTAL,
        });
    });

    it("returns nothing for an unsigned extrinsic", () => {
        const { signature } = processorExtrinsic(EXTRINSICS.unsignedTimestamp);
        expect(decodeMortality(signature, EXTRINSICS.unsignedTimestamp.height)).toBeUndefined();
    });

    it.each([undefined, { __kind: "Forever" }, { __kind: "Mortal165" }])("throws on an unknown era: %j", (era) => {
        expect(() => decodeMortality(signatureWithEra(era), 1)).toThrow(/mortality/i);
    });
});
