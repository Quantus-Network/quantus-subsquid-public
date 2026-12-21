import fs from "fs";
import path from "path";
import { decodeExtrinsics } from "@subsquid/substrate-data/lib/parsing/extrinsic";
import { BlockHeader, Call, Extrinsic } from "@subsquid/substrate-processor/lib/mapping";
import { Runtime } from "@subsquid/substrate-runtime";
import { toJSON } from "@subsquid/util-internal-json";
import { parseMetadataJsonl } from "../utils/mergeMetadata";

type ExtrinsicFixture = { height: number; specVersion: number; hash: string; raw: string };

/** Mainnet extrinsics as returned by chain_getBlock. `transfer` was replayed in block 189030. */
export const EXTRINSICS: Record<
    "transfer" | "batch" | "immortalRemark" | "scheduleTransfer" | "unsignedTimestamp",
    ExtrinsicFixture
> = JSON.parse(fs.readFileSync(path.join(__dirname, "extrinsics.json"), "utf8"));

const runtimes = new Map<number, Runtime>();

function runtimeFor(specVersion: number): Runtime {
    const cached = runtimes.get(specVersion);
    if (cached) return cached;

    const records = parseMetadataJsonl(fs.readFileSync(path.join(process.cwd(), "metadata.jsonl"), "utf8"));
    const record = records.find((r) => r.specVersion === specVersion);
    if (!record) throw new Error(`No metadata for spec version ${specVersion}`);
    const runtime = new Runtime(
        { specName: record.specName, specVersion, implName: "-", implVersion: 0 },
        record.metadata,
    );
    runtimes.set(specVersion, runtime);
    return runtime;
}

/** Builds the extrinsic the way the RPC data source hands it to the processor. */
export function processorExtrinsic(fixture: ExtrinsicFixture): Extrinsic {
    const runtime = runtimeFor(fixture.specVersion);
    const [decoded] = decodeExtrinsics(runtime, [fixture.raw], true);

    const header = new BlockHeader(runtime, runtime, { height: fixture.height, hash: "0x" + "ab".repeat(32) } as any);
    const extrinsic = new Extrinsic(header, 1);
    extrinsic.version = decoded.extrinsic.version;
    if (decoded.extrinsic.signature) extrinsic.signature = toJSON(decoded.extrinsic.signature);
    extrinsic.hash = decoded.extrinsic.hash;
    extrinsic.success = true;
    extrinsic.fee = 1n;

    const call = new Call(header, 1, []);
    call.name = decoded.call.name;
    call.args = toJSON(decoded.call.args);
    extrinsic.call = call;
    return extrinsic;
}
