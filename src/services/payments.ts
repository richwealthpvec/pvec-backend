import { payments, paymentAllocations } from "../db/schema";
import { eq, and } from "drizzle-orm";
import type { NeonHttpDatabase } from "drizzle-orm/neon-http";

/* ── List payments for an org ──────────────────────── */
export async function listByOrg(db: NeonHttpDatabase, orgId: string) {
    return db
        .select()
        .from(payments)
        .where(eq(payments.organizationId, orgId))
        .orderBy(payments.createdAt);
}

/* ── Get single payment with allocations ───────────── */
export async function getById(db: NeonHttpDatabase, orgId: string, id: string) {
    const [payment] = await db
        .select()
        .from(payments)
        .where(and(eq(payments.id, id), eq(payments.organizationId, orgId)));

    if (!payment) return null;

    const allocations = await db
        .select()
        .from(paymentAllocations)
        .where(eq(paymentAllocations.paymentId, id));

    return { ...payment, allocations };
}

/* ── Create payment with optional allocations ──────── */
type CreatePaymentInput = {
    orgId: string;
    amount: string;
    currency?: string;
    method?: string;
    reference?: string;
    paymentDate?: string;
    createdBy?: string;
    allocations?: {
        invoiceId: string;
        amount: string;
    }[];
};

export async function createWithAllocations(db: NeonHttpDatabase, data: CreatePaymentInput) {
    const [payment] = await db
        .insert(payments)
        .values({
            organizationId: data.orgId,
            amount: data.amount,
            currency: data.currency,
            method: data.method,
            reference: data.reference,
            paymentDate: data.paymentDate ? new Date(data.paymentDate) : undefined,
            createdBy: data.createdBy,
        })
        .returning();

    if (data.allocations && data.allocations.length > 0) {
        await db.insert(paymentAllocations).values(
            data.allocations.map((a) => ({
                paymentId: payment.id,
                invoiceId: a.invoiceId,
                amount: a.amount,
            }))
        );
    }

    return payment;
}
