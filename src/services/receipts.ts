import { receipts } from "../db/schema";
import { eq, and } from "drizzle-orm";
import type { NeonHttpDatabase } from "drizzle-orm/neon-http";

/* ── List receipts for an org ──────────────────────── */
export async function listByOrg(db: NeonHttpDatabase, orgId: string) {
    return db
        .select()
        .from(receipts)
        .where(eq(receipts.organizationId, orgId))
        .orderBy(receipts.issuedAt);
}

/* ── Get single receipt ────────────────────────────── */
export async function getById(db: NeonHttpDatabase, orgId: string, id: string) {
    const [receipt] = await db
        .select()
        .from(receipts)
        .where(and(eq(receipts.id, id), eq(receipts.organizationId, orgId)));

    return receipt ?? null;
}

/* ── Create receipt ────────────────────────────────── */
type CreateReceiptInput = {
    orgId: string;
    receiptNumber: string;
    paymentId?: string;
    createdBy?: string;
};

export async function create(db: NeonHttpDatabase, data: CreateReceiptInput) {
    const [receipt] = await db
        .insert(receipts)
        .values({
            organizationId: data.orgId,
            receiptNumber: data.receiptNumber,
            paymentId: data.paymentId,
            createdBy: data.createdBy,
        })
        .returning();

    return receipt;
}
