
import { decimalToNumber, formatCurrency } from '@/lib/decimal';

import type { ReceiptSnapshot } from './transactions.types';


export type ReceiptPaperWidth = 58 | 80;


function escapeHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}


function formatDate(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'short',
        timeStyle: 'short',
    }).format(date);
}


export function buildReceiptHtml(
    snapshot: ReceiptSnapshot,
    paperWidth: ReceiptPaperWidth,
): string {
    const { transaction, items, customer, payments, paymentResult } =
        snapshot;


    const itemHtml = items.map((item) => {
        const name = escapeHtml(item.name);
        const sku = escapeHtml(item.sku);
        const quantity = item.quantity;
        const unitPrice = decimalToNumber(item.unitPrice);
        const discount = decimalToNumber(item.discountAmount);
        const subtotal = decimalToNumber(item.subtotal);
        const notes = item.notes
            ? `<div class="muted">Catatan: ${escapeHtml(item.notes)}</div>`
            : '';

        return `
            <div class="item">
                <div class="item-name">${name}</div>
                <div class="muted">${sku}</div>
                <div class="item-row">
                    <span>${quantity} x ${formatCurrency(unitPrice)}</span>
                    <strong>${formatCurrency(subtotal)}</strong>
                </div>
                ${discount > 0
                ? `<div class="item-row muted">
                            <span>Diskon item</span>
                            <span>-${formatCurrency(discount)}</span>
                        </div>`
                : ''
            }
                ${notes}
            </div>
        `;
    }).join('');

    const paymentHtml = payments.map((payment) => `
        <div class="row">
            <span>${escapeHtml(payment.methodName)}</span>
            <strong>${formatCurrency(decimalToNumber(payment.amount))}</strong>
        </div>
        ${payment.referenceNumber
            ? `<div class="muted">
                    Ref: ${escapeHtml(payment.referenceNumber)}
                </div>`
            : ''
        }
    `).join('');


    const statusLabel =
        paymentResult.status === 'PAID'
            ? 'LUNAS'
            : paymentResult.status === 'PARTIAL'
                ? 'PEMBAYARAN SEBAGIAN'
                : paymentResult.status;


    return `
        <!DOCTYPE html>
        <html lang="id">
        <head>
            <meta charset="UTF-8">
            <meta
                http-equiv="Content-Security-Policy"
                content="default-src 'none'; style-src 'unsafe-inline';"
            >
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <title>Struk ${escapeHtml(transaction.code)}</title>
            <style>
                @page {
                    size: ${paperWidth}mm auto;
                    margin: 0;
                }

                * {
                    box-sizing: border-box;
                }

                body {
                    width: ${paperWidth}mm;
                    margin: 0;
                    padding: 4mm;
                    color: #000;
                    background: #fff;
                    font-family: Arial, sans-serif;
                    font-size: 10px;
                    line-height: 1.4;
                }

                .center {
                    text-align: center;
                }

                .title {
                    font-size: 16px;
                    font-weight: 700;
                }

                .muted {
                    color: #444;
                    font-size: 9px;
                    overflow-wrap: anywhere;
                }

                .divider {
                    border-top: 1px dashed #000;
                    margin: 8px 0;
                }

                .row,
                .item-row {
                    display: flex;
                    justify-content: space-between;
                    gap: 8px;
                }

                .row strong,
                .item-row strong {
                    text-align: right;
                    overflow-wrap: anywhere;
                }

                .item {
                    margin: 8px 0;
                }

                .item-name {
                    font-weight: 700;
                    overflow-wrap: anywhere;
                }

                .total {
                    font-size: 13px;
                    font-weight: 700;
                }

                .status {
                    margin-top: 10px;
                    border: 1px solid #000;
                    padding: 5px;
                    text-align: center;
                    font-weight: 700;
                }

                .footer {
                    margin-top: 12px;
                    text-align: center;
                }
            </style>
        </head>
        <body>
            <header class="center">
                <div class="title">JagoCashier</div>
                <div>Struk Pembayaran</div>
            </header>

            <div class="divider"></div>

            <div>No: ${escapeHtml(transaction.code)}</div>
            <div>Tanggal: ${escapeHtml(formatDate(transaction.transactionDate))}</div>
            <div>Kasir ID: ${transaction.userId}</div>
            ${customer
            ? `<div>Pelanggan: ${escapeHtml(customer.fullName)}</div>
                       <div class="muted">Kode: ${escapeHtml(customer.code)}</div>
                       ${customer.phone
                ? `<div class="muted">Telepon: ${escapeHtml(customer.phone)}</div>`
                : ''
            }`
            : '<div>Pelanggan: Umum</div>'
        }

            <div class="divider"></div>

            ${itemHtml}

            <div class="divider"></div>

            <div class="row">
                <span>Subtotal</span>
                <strong>${formatCurrency(decimalToNumber(transaction.subtotal))}</strong>
            </div>

            <div class="row">
                <span>Diskon transaksi</span>
                <strong>-${formatCurrency(decimalToNumber(transaction.discountAmount))}</strong>
            </div>

            <div class="row">
                <span>Pajak</span>
                <strong>${formatCurrency(decimalToNumber(transaction.taxAmount))}</strong>
            </div>

            <div class="divider"></div>

            <div class="row total">
                <span>TOTAL</span>
                <strong>${formatCurrency(decimalToNumber(transaction.totalAmount))}</strong>
            </div>

            <div class="divider"></div>

            <strong>Rincian pembayaran</strong>
            ${paymentHtml}

            <div class="divider"></div>

            <div class="row">
                <span>Total dibayar</span>
                <strong>${formatCurrency(decimalToNumber(paymentResult.paid))}</strong>
            </div>

            <div class="row">
                <span>Kembalian</span>
                <strong>${formatCurrency(decimalToNumber(paymentResult.change))}</strong>
            </div>

            <div class="row">
                <span>Sisa tagihan</span>
                <strong>${formatCurrency(decimalToNumber(paymentResult.remaining))}</strong>
            </div>

            <div class="status">${escapeHtml(statusLabel)}</div>

            <footer class="footer">
                Terima kasih atas kunjungan Anda.
                <div class="muted">Simpan struk ini sebagai bukti pembayaran.</div>
            </footer>
        </body>
        </html>
    `;
}
