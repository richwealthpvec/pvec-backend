import { invoices, invoiceItems } from "../db/schema";
import { eq, and, isNull } from "drizzle-orm";
import type { NeonHttpDatabase } from "drizzle-orm/neon-http";

/* ── List all invoices for an org ──────────────────── */
export async function listByOrg(db: NeonHttpDatabase, orgId: string) {
    return db
        .select()
        .from(invoices)
        .where(and(eq(invoices.organizationId, orgId), isNull(invoices.deletedAt)))
        .orderBy(invoices.createdAt);
}

/* ── Get single invoice with its line items ────────── */
export async function getById(db: NeonHttpDatabase, orgId: string, id: string) {
    const [invoice] = await db
        .select()
        .from(invoices)
        .where(
            and(
                eq(invoices.id, id),
                eq(invoices.organizationId, orgId),
                isNull(invoices.deletedAt)
            )
        );

    if (!invoice) return null;

    const items = await db
        .select()
        .from(invoiceItems)
        .where(eq(invoiceItems.invoiceId, id));

    return { ...invoice, items };
}

/* ── Create invoice + items ────────────────────────── */
type CreateInvoiceInput = {
    orgId: string;
    customerId?: string;
    invoiceNumber: string;
    currency?: string;
    subtotal?: string;
    taxTotal?: string;
    discountTotal?: string;
    total?: string;
    balance?: string;
    issueDate?: string;
    dueDate?: string;
    notes?: string;
    createdBy?: string;
    items: {
        description: string;
        quantity?: string;
        unitPrice?: string;
        taxRate?: string;
        amount?: string;
        productId?: string;
        taxRateId?: string;
    }[];
};

export async function create(db: NeonHttpDatabase, data: CreateInvoiceInput) {
    const [invoice] = await db
        .insert(invoices)
        .values({
            organizationId: data.orgId,
            customerId: data.customerId,
            invoiceNumber: data.invoiceNumber,
            currency: data.currency,
            subtotal: data.subtotal,
            taxTotal: data.taxTotal,
            discountTotal: data.discountTotal,
            total: data.total,
            balance: data.balance,
            issueDate: data.issueDate,
            dueDate: data.dueDate,
            notes: data.notes,
            createdBy: data.createdBy,
        })
        .returning();

    if (data.items.length > 0) {
        await db.insert(invoiceItems).values(
            data.items.map((item) => ({
                invoiceId: invoice.id,
                description: item.description,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                taxRate: item.taxRate,
                amount: item.amount,
                productId: item.productId,
                taxRateId: item.taxRateId,
            }))
        );
    }

    return invoice;
}

/* ── Update invoice fields ─────────────────────────── */
export async function update(
    db: NeonHttpDatabase,
    orgId: string,
    id: string,
    data: Partial<{
        customerId: string;
        status: string;
        currency: string;
        subtotal: string;
        taxTotal: string;
        discountTotal: string;
        total: string;
        balance: string;
        issueDate: string;
        dueDate: string;
        notes: string;
    }>
) {
    const [updated] = await db
        .update(invoices)
        .set(data)
        .where(and(eq(invoices.id, id), eq(invoices.organizationId, orgId)))
        .returning();

    return updated ?? null;
}

/* ── Soft-delete ───────────────────────────────────── */
export async function softDelete(db: NeonHttpDatabase, orgId: string, id: string) {
    const [deleted] = await db
        .update(invoices)
        .set({ deletedAt: new Date() })
        .where(and(eq(invoices.id, id), eq(invoices.organizationId, orgId)))
        .returning();

    return deleted ?? null;
}
