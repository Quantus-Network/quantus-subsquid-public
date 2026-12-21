import assert from "assert";
import { blake2b } from "@noble/hashes/blake2b";
import { bytesToHex } from "../helper";

/**
 * Rebuilds the SCALE bytes of an extrinsic. The data source decodes blocks and drops
 * the original bytes, so they are re-encoded and checked against the extrinsic hash.
 */
export function encodeRawExtrinsic(extrinsic: { id: string; hash?: string }): Uint8Array {
    // Extrinsic.encode() exists at runtime but is missing from the processor's public types
    const raw = (extrinsic as unknown as { encode(): Uint8Array }).encode();
    const hash = bytesToHex(blake2b(raw, { dkLen: 32 }));
    assert(
        hash === extrinsic.hash,
        `Re-encoded extrinsic ${extrinsic.id} does not match its hash: expected ${extrinsic.hash}, got ${hash}`,
    );
    return raw;
}
