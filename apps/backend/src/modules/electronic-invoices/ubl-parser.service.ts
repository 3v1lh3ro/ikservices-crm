import { Injectable, BadRequestException } from '@nestjs/common';
import { XMLParser } from 'fast-xml-parser';

export interface ParsedLine {
  lineNumber: number;
  code: string | null;
  standardCode: string | null;
  description: string;
  unit: string | null;
  quantity: string;
  unitPrice: string;
  lineTotal: string;
  discountPercent: string;
  discount: string;
  surcharge: string;
  ivaBase: string;
  iva: string;
  ivaRate: string;
  incBase: string;
  inc: string;
  incRate: string;
}

export interface ParsedInvoice {
  documentType: 'INVOICE' | 'CREDIT_NOTE' | 'DEBIT_NOTE';
  typeCode: string | null;
  cufe: string;
  prefix: string | null;
  number: string;
  issueDate: string;
  issueTime: string | null;
  currency: string;
  issuerName: string;
  issuerNit: string;
  issuerTaxLevel: string | null;
  buyerName: string;
  buyerNit: string;
  buyerTaxLevel: string | null;
  subtotal: string;
  taxableAmount: string;
  iva: string;
  ivaRate: string | null;
  ica: string;
  inc: string;
  reteIva: string;
  reteIca: string;
  totalTax: string;
  total: string;
  paymentMeans: string | null;
  qrCode: string | null;
  authorization: string | null;
  lines: ParsedLine[];
}

// Devuelve siempre un arreglo (los nodos UBL repetibles a veces vienen como objeto unico)
function asArray<T>(x: T | T[] | undefined | null): T[] {
  if (x === undefined || x === null) return [];
  return Array.isArray(x) ? x : [x];
}

// Extrae el texto de un nodo, venga como string plano o como objeto { '#text': ... }
function txt(node: any): string | null {
  if (node === undefined || node === null) return null;
  if (typeof node === 'object') {
    const v = node['#text'];
    return v === undefined || v === null ? null : String(v);
  }
  return String(node);
}

function num(node: any): string {
  const t = txt(node);
  if (t === null || t.trim() === '') return '0';
  const n = Number(t);
  return Number.isFinite(n) ? t.trim() : '0';
}

@Injectable()
export class UblParserService {
  private readonly parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    removeNSPrefix: true, // quita cbc:/cac:/sts: para acceder por nombre simple
    parseTagValue: false, // mantiene numeros como string (evita perdida de decimales)
    trimValues: true,
  });

  parse(xml: string, fileName?: string): ParsedInvoice {
    let root: any;
    try {
      root = this.parser.parse(xml);
    } catch (e) {
      throw new BadRequestException(
        `XML invalido${fileName ? ` (${fileName})` : ''}: ${(e as Error).message}`,
      );
    }

    // Los XML que llegan por correo suelen venir como AttachedDocument (sobre
    // DIAN) con la factura firmada embebida dentro de cbc:Description (CDATA).
    if (root.AttachedDocument) {
      const inner = this.extractAttachedInvoice(root.AttachedDocument);
      if (!inner) {
        throw new BadRequestException(
          `AttachedDocument sin factura embebida${fileName ? ` (${fileName})` : ''}`,
        );
      }
      return this.parse(inner, fileName);
    }

    const isCredit = !!root.CreditNote;
    const isDebit = !!root.DebitNote;
    const doc = root.Invoice || root.CreditNote || root.DebitNote;
    if (!doc) {
      throw new BadRequestException(
        `El archivo${fileName ? ` ${fileName}` : ''} no es un documento UBL (Invoice/CreditNote)`,
      );
    }

    const documentType = isCredit ? 'CREDIT_NOTE' : isDebit ? 'DEBIT_NOTE' : 'INVOICE';

    // --- DianExtensions ---
    const dian = this.findDianExtensions(doc);
    const authorization = txt(dian?.InvoiceControl?.InvoiceAuthorization);
    const prefix = txt(dian?.InvoiceControl?.AuthorizedInvoices?.Prefix);
    const qrCode = txt(dian?.QRCode);

    // --- Identificacion ---
    const cufe = txt(doc.UUID);
    if (!cufe) throw new BadRequestException(`Documento sin CUFE/CUDE${fileName ? ` (${fileName})` : ''}`);
    const number = txt(doc.ID) ?? '';
    const typeCode = txt(doc.InvoiceTypeCode ?? doc.CreditNoteTypeCode ?? doc.DebitNoteTypeCode);

    // --- Partes ---
    const supplier = this.party(doc.AccountingSupplierParty);
    const customer = this.party(doc.AccountingCustomerParty);

    // --- Forma de pago ---
    const pmId = txt(asArray(doc.PaymentMeans)[0]?.ID);
    const paymentMeans = pmId === '1' ? 'CONTADO' : pmId === '2' ? 'CREDITO' : null;

    // --- Totales ---
    const lmt = doc.LegalMonetaryTotal || {};
    const subtotal = num(lmt.LineExtensionAmount);
    const taxableAmount = num(lmt.TaxExclusiveAmount);
    const total = num(lmt.PayableAmount);

    // --- Impuestos por esquema ---
    const tax = this.aggregateTaxes(doc.TaxTotal);
    const rete = this.aggregateTaxes(doc.WithholdingTaxTotal);

    // --- Lineas ---
    const rawLines = asArray(doc.InvoiceLine ?? doc.CreditNoteLine ?? doc.DebitNoteLine);
    const lines = rawLines.map((l, i) => this.line(l, i));

    return {
      documentType,
      typeCode,
      cufe,
      prefix,
      number,
      issueDate: txt(doc.IssueDate) ?? '',
      issueTime: txt(doc.IssueTime),
      currency: txt(doc.DocumentCurrencyCode) ?? 'COP',
      issuerName: supplier.name,
      issuerNit: supplier.nit,
      issuerTaxLevel: supplier.taxLevel,
      buyerName: customer.name,
      buyerNit: customer.nit,
      buyerTaxLevel: customer.taxLevel,
      subtotal,
      taxableAmount: taxableAmount !== '0' ? taxableAmount : tax.base.iva,
      iva: tax.iva,
      ivaRate: tax.ivaRate,
      ica: tax.ica,
      inc: tax.inc,
      reteIva: rete.iva,
      reteIca: rete.ica,
      totalTax: tax.total,
      total,
      paymentMeans,
      qrCode,
      authorization,
      lines,
    };
  }

  /** Saca el XML de la factura/nota embebida dentro de un AttachedDocument. */
  private extractAttachedInvoice(attached: any): string | null {
    for (const att of asArray(attached?.Attachment)) {
      const desc = att?.ExternalReference?.Description;
      const content = txt(desc);
      if (content && /<(Invoice|CreditNote|DebitNote)[\s>]/.test(content)) {
        return content;
      }
    }
    // Algunos proveedores anidan la descripcion en otras rutas; busqueda amplia
    const raw = JSON.stringify(attached);
    const m = raw.match(/<(Invoice|CreditNote|DebitNote)[\s\S]*?<\/\1>/);
    return m ? m[0].replace(/\\"/g, '"').replace(/\\n/g, '\n') : null;
  }

  private findDianExtensions(doc: any): any {
    for (const ext of asArray(doc?.UBLExtensions?.UBLExtension)) {
      const dian = ext?.ExtensionContent?.DianExtensions;
      if (dian) return dian;
    }
    return null;
  }

  private party(wrapper: any): { name: string; nit: string; taxLevel: string | null } {
    const party = wrapper?.Party || {};
    const taxScheme = party.PartyTaxScheme || {};
    const legal = party.PartyLegalEntity || {};
    const partyName = asArray(party.PartyName)[0];
    const name =
      txt(taxScheme.RegistrationName) ||
      txt(legal.RegistrationName) ||
      txt(partyName?.Name) ||
      '';
    const nit =
      txt(taxScheme.CompanyID) ||
      txt(legal.CompanyID) ||
      txt(party.PartyIdentification?.ID) ||
      '';
    const taxLevel = txt(taxScheme.TaxLevelCode);
    return { name, nit, taxLevel };
  }

  /** Suma TaxAmount por esquema (01=IVA, 03=ICA, 04=INC) y captura la tarifa de IVA. */
  private aggregateTaxes(taxTotalNode: any) {
    let iva = 0, ica = 0, inc = 0, total = 0;
    let ivaRate: string | null = null;
    const base = { iva: '0' };

    for (const tt of asArray(taxTotalNode)) {
      total += Number(num(tt.TaxAmount));
      for (const sub of asArray(tt.TaxSubtotal)) {
        const amount = Number(num(sub.TaxAmount));
        const taxableAmount = num(sub.TaxableAmount);
        const cat = sub.TaxCategory || {};
        const schemeId = txt(cat.TaxScheme?.ID);
        const percent = txt(cat.Percent);
        if (schemeId === '01') {
          iva += amount;
          if (percent) ivaRate = percent;
          base.iva = taxableAmount;
        } else if (schemeId === '03') {
          ica += amount;
        } else if (schemeId === '04') {
          inc += amount;
        } else if (schemeId === '05') {
          // ReteIVA (en WithholdingTaxTotal)
          iva += amount;
        } else if (schemeId === '07') {
          // ReteICA
          ica += amount;
        }
      }
    }
    return {
      iva: iva.toFixed(2),
      ica: ica.toFixed(2),
      inc: inc.toFixed(2),
      total: total.toFixed(2),
      ivaRate,
      base,
    };
  }

  private line(l: any, index: number): ParsedLine {
    const item = l.Item || {};
    const price = l.Price || {};
    const lineTax = this.aggregateTaxes(l.TaxTotal);

    // Descuentos/recargos a nivel de linea
    let discount = 0, surcharge = 0, discountPercent = 0;
    for (const ac of asArray(l.AllowanceCharge)) {
      const amount = Number(num(ac.Amount));
      const isCharge = txt(ac.ChargeIndicator) === 'true';
      if (isCharge) surcharge += amount;
      else {
        discount += amount;
        const mp = txt(ac.MultiplierFactorNumeric);
        if (mp) discountPercent = Number(mp);
      }
    }

    const qty = num(l.InvoicedQuantity ?? l.CreditedQuantity ?? l.DebitedQuantity);
    const unit =
      asArray(l.InvoicedQuantity ?? l.CreditedQuantity ?? l.DebitedQuantity)[0]?.['@_unitCode'] ??
      (l.InvoicedQuantity ?? l.CreditedQuantity)?.['@_unitCode'] ??
      null;

    return {
      lineNumber: Number(txt(l.ID)) || index + 1,
      code: txt(item.SellersItemIdentification?.ID),
      standardCode: txt(item.StandardItemIdentification?.ID),
      description: txt(item.Description) ?? '',
      unit: unit ? String(unit) : null,
      quantity: qty,
      unitPrice: num(price.PriceAmount),
      lineTotal: num(l.LineExtensionAmount),
      discountPercent: discountPercent ? discountPercent.toFixed(2) : '0',
      discount: discount.toFixed(2),
      surcharge: surcharge.toFixed(2),
      ivaBase: lineTax.base.iva,
      iva: lineTax.iva,
      ivaRate: lineTax.ivaRate ?? '0',
      incBase: '0',
      inc: lineTax.inc,
      incRate: '0',
    };
  }
}
