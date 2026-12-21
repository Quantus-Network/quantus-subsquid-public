import {Entity as Entity_, Column as Column_, PrimaryColumn as PrimaryColumn_, StringColumn as StringColumn_, Index as Index_, ManyToOne as ManyToOne_, IntColumn as IntColumn_, DateTimeColumn as DateTimeColumn_, BooleanColumn as BooleanColumn_, BigIntColumn as BigIntColumn_, BytesColumn as BytesColumn_, OneToMany as OneToMany_} from "@subsquid/typeorm-store"
import {Block} from "./block.model"
import {Account} from "./account.model"
import {ExtrinsicMortality} from "./_extrinsicMortality"
import {Event} from "./event.model"

/**
 * An extrinsic (transaction) submitted to the chain
 */
@Entity_()
export class Extrinsic {
    constructor(props?: Partial<Extrinsic>) {
        Object.assign(this, props)
    }

    /**
     * Extrinsic hash; a replay of the same bytes in a later block gets {hash}-{blockHeight}-{blockHashPrefix}-{indexInBlock}
     */
    @PrimaryColumn_()
    id!: string

    /**
     * Extrinsic hash; not unique across replays
     */
    @Index_()
    @StringColumn_({nullable: false})
    hash!: string

    @Index_()
    @ManyToOne_(() => Block, {nullable: true})
    block!: Block

    /**
     * Index of the extrinsic within the block
     */
    @Index_()
    @IntColumn_({nullable: false})
    indexInBlock!: number

    @Index_()
    @DateTimeColumn_({nullable: false})
    timestamp!: Date

    /**
     * Account that signed and submitted the extrinsic (null for unsigned extrinsics like wormhole proofs)
     */
    @Index_()
    @ManyToOne_(() => Account, {nullable: true})
    signer!: Account | undefined | null

    /**
     * Pallet name (e.g., 'Balances', 'ReversibleTransfers')
     */
    @Index_()
    @StringColumn_({nullable: false})
    pallet!: string

    /**
     * Call name (e.g., 'transfer', 'transfer_keep_alive')
     */
    @Index_()
    @StringColumn_({nullable: false})
    call!: string

    /**
     * Decoded call arguments as JSON
     */
    @StringColumn_({nullable: false})
    args!: string

    /**
     * Whether the extrinsic succeeded
     */
    @Index_()
    @BooleanColumn_({nullable: false})
    success!: boolean

    /**
     * Transaction fee paid
     */
    @BigIntColumn_({nullable: false})
    fee!: bigint

    /**
     * Complete SCALE-encoded extrinsic, as submitted (null for Wormhole extrinsics, whose proofs are too big to store)
     */
    @BytesColumn_({nullable: true})
    raw!: Uint8Array | undefined | null

    /**
     * Null for unsigned extrinsics, which carry no era
     */
    @Column_("varchar", {length: 8, nullable: true})
    mortality!: ExtrinsicMortality | undefined | null

    /**
     * Length of the era in blocks (null unless MORTAL)
     */
    @IntColumn_({nullable: true})
    mortalityPeriod!: number | undefined | null

    /**
     * First block of the era (null unless MORTAL)
     */
    @IntColumn_({nullable: true})
    validFromBlock!: number | undefined | null

    /**
     * Last block of the era (null unless MORTAL)
     */
    @IntColumn_({nullable: true})
    validToBlock!: number | undefined | null

    /**
     * Events emitted by this extrinsic
     */
    @OneToMany_(() => Event, e => e.extrinsic)
    events!: Event[]
}
