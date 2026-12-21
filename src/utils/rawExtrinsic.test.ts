import { EXTRINSICS, processorExtrinsic } from "../__fixtures__/extrinsics";
import { bytesToHex } from "../helper";
import { encodeRawExtrinsic } from "./rawExtrinsic";

describe("encodeRawExtrinsic", () => {
    it.each(["transfer", "batch", "immortalRemark", "scheduleTransfer"] as const)(
        "rebuilds the exact on-chain bytes of a signed extrinsic (%s)",
        (name) => {
            expect(bytesToHex(encodeRawExtrinsic(processorExtrinsic(EXTRINSICS[name])))).toBe(EXTRINSICS[name].raw);
        },
    );

    it("throws when the rebuilt bytes do not hash to the extrinsic hash", () => {
        const extrinsic = processorExtrinsic(EXTRINSICS.transfer);
        extrinsic.hash = "0x" + "00".repeat(32);

        expect(() => encodeRawExtrinsic(extrinsic)).toThrow(/does not match its hash/);
    });
});
