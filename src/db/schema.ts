import {
    pgTable,
    uuid,
    text,
    timestamp,
    numeric,
    date,
    boolean,
    index,
    uniqueIndex,
} from "drizzle-orm/pg-core";
import { user, organization } from "./auth-schema";

/* BETTER AUTH TABLES REMOVED - NOW IN auth-schema.ts */

/* =====================================================
   APPLICATION TABLES
===================================================== */

export const customers = pgTable("customers", {
    id: uuid("id").defaultRandom().primaryKey(),

    organizationId: text("organization_id")
        .notNull()
        .references(() => organization.id, { onDelete: "cascade" }),

    name: text("name").notNull(),
    email: text("email"),
    phone: text("phone"),
    address: text("address"),

    taxId: text("tax_id"),
    deletedAt: timestamp("deleted_at"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* =====================================================
   INVOICES
===================================================== */

export const invoices = pgTable(
    "invoices",
    {
        id: uuid("id").defaultRandom().primaryKey(),

        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, { onDelete: "cascade" }),

        customerId: uuid("customer_id").references(() => customers.id),

        invoiceNumber: text("invoice_number").notNull(),

        status: text("status").default("draft"), // draft sent partial paid overdue void

        currency: text("currency"),

        subtotal: numeric("subtotal"),
        taxTotal: numeric("tax_total"),
        discountTotal: numeric("discount_total"),
        total: numeric("total"),
        balance: numeric("balance"),

        issueDate: date("issue_date"),
        dueDate: date("due_date"),

        notes: text("notes"),

        createdBy: text("created_by").references(() => user.id),
        deletedAt: timestamp("deleted_at"),

        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    (t) => ({
        orgInvoiceIdx: index("org_invoice_idx").on(t.organizationId),
        orgInvoiceNumberIdx: uniqueIndex("org_invoice_no_idx").on(
            t.organizationId,
            t.invoiceNumber
        ),
    })
);

/* =====================================================
   INVOICE ITEMS
===================================================== */

export const invoiceItems = pgTable("invoice_items", {
    id: uuid("id").defaultRandom().primaryKey(),

    invoiceId: uuid("invoice_id")
        .notNull()
        .references(() => invoices.id, { onDelete: "cascade" }),

    description: text("description").notNull(),
    quantity: numeric("quantity"),
    unitPrice: numeric("unit_price"),
    taxRate: numeric("tax_rate"),

    amount: numeric("amount"),

    productId: uuid("product_id").references(() => products.id),
    taxRateId: uuid("tax_rate_id").references(() => taxRates.id),
});

/* =====================================================
   PAYMENTS
===================================================== */

export const payments = pgTable(
    "payments",
    {
        id: uuid("id").defaultRandom().primaryKey(),

        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, { onDelete: "cascade" }),

        amount: numeric("amount").notNull(),
        currency: text("currency"),

        method: text("method"), // cash momo bank card
        reference: text("reference"),

        paymentDate: timestamp("payment_date"),

        createdBy: text("created_by").references(() => user.id),

        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    (t) => ({
        orgPaymentIdx: index("org_payment_idx").on(t.organizationId),
    })
);

/* =====================================================
   PAYMENT ALLOCATIONS
===================================================== */

export const paymentAllocations = pgTable("payment_allocations", {
    id: uuid("id").defaultRandom().primaryKey(),

    paymentId: uuid("payment_id")
        .notNull()
        .references(() => payments.id, { onDelete: "cascade" }),

    invoiceId: uuid("invoice_id")
        .notNull()
        .references(() => invoices.id, { onDelete: "cascade" }),

    amount: numeric("amount").notNull(),
});

/* =====================================================
   RECEIPTS
===================================================== */

export const receipts = pgTable(
    "receipts",
    {
        id: uuid("id").defaultRandom().primaryKey(),

        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, { onDelete: "cascade" }),

        receiptNumber: text("receipt_number").notNull(),

        paymentId: uuid("payment_id").references(() => payments.id),

        issuedAt: timestamp("issued_at").defaultNow(),

        createdBy: text("created_by").references(() => user.id),
    },
    (t) => ({
        orgReceiptIdx: index("org_receipt_idx").on(t.organizationId),
        orgReceiptNumberIdx: uniqueIndex("org_receipt_no_idx").on(
            t.organizationId,
            t.receiptNumber
        ),
    })
);

/* =====================================================
   CREDIT NOTES
===================================================== */

export const creditNotes = pgTable("credit_notes", {
    id: uuid("id").defaultRandom().primaryKey(),

    organizationId: text("organization_id")
        .notNull()
        .references(() => organization.id, { onDelete: "cascade" }),

    invoiceId: uuid("invoice_id").references(() => invoices.id),

    amount: numeric("amount"),
    reason: text("reason"),

    createdAt: timestamp("created_at").defaultNow(),
});

/* =====================================================
   CHART OF ACCOUNTS
===================================================== */

export const accounts = pgTable(
    "accounts",
    {
        id: uuid("id").defaultRandom().primaryKey(),

        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, { onDelete: "cascade" }),

        code: text("code"), // 1000 cash 1100 receivable
        name: text("name"),
        type: text("type"), // asset liability revenue expense equity
        deletedAt: timestamp("deleted_at"),

        createdAt: timestamp("created_at").defaultNow(),
    },
    (t) => ({
        orgAccountCodeIdx: uniqueIndex("org_account_code_idx").on(
            t.organizationId,
            t.code
        ),
    })
);

/* =====================================================
   JOURNAL ENTRIES
===================================================== */

export const journalEntries = pgTable(
    "journal_entries",
    {
        id: uuid("id").defaultRandom().primaryKey(),

        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, { onDelete: "cascade" }),

        reference: text("reference"),
        description: text("description"),

        date: date("date"),

        createdAt: timestamp("created_at").defaultNow(),
    },
    (t) => ({
        orgJournalIdx: index("org_journal_idx").on(t.organizationId),
    })
);

/* =====================================================
   JOURNAL LINES (DOUBLE ENTRY)
===================================================== */

export const journalLines = pgTable("journal_lines", {
    id: uuid("id").defaultRandom().primaryKey(),

    journalEntryId: uuid("journal_entry_id")
        .notNull()
        .references(() => journalEntries.id, { onDelete: "cascade" }),

    accountId: uuid("account_id").references(() => accounts.id),

    debit: numeric("debit"),
    credit: numeric("credit"),
});

/* =====================================================
   AUDIT LOGS
===================================================== */

export const auditLogs = pgTable(
    "audit_logs",
    {
        id: uuid("id").defaultRandom().primaryKey(),

        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, { onDelete: "cascade" }),

        userId: text("user_id").references(() => user.id),

        entity: text("entity"), // invoice payment receipt etc
        entityId: uuid("entity_id"),

        action: text("action"), // created updated deleted paid

        metadata: text("metadata"),

        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    (t) => ({
        orgAuditIdx: index("org_audit_idx").on(
            t.organizationId,
            t.createdAt
        ),
    })
);

/* =====================================================
   MASTER DATA
===================================================== */

export const taxRates = pgTable("tax_rates", {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: text("organization_id")
        .notNull()
        .references(() => organization.id, { onDelete: "cascade" }),

    name: text("name").notNull(),
    rate: numeric("rate").notNull(),
    isDefault: boolean("is_default").default(false),

    createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const products = pgTable("products", {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: text("organization_id")
        .notNull()
        .references(() => organization.id, { onDelete: "cascade" }),

    name: text("name").notNull(),
    description: text("description"),
    sku: text("sku"),
    unitPrice: numeric("unit_price"),

    isActive: boolean("is_active").default(true),
    deletedAt: timestamp("deleted_at"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
});
