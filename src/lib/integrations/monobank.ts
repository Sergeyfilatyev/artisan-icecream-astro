export interface MonobankInvoiceRequest {
  orderNumber: string;
  totalAmount: number;
  items: { name: string; quantity: number; price: number }[];
  redirectUrl: string;
  webhookUrl: string;
}

export async function createMonobankInvoice(
  token: string,
  data: MonobankInvoiceRequest
): Promise<{ success: boolean; invoiceId?: string; pageUrl?: string; error?: string }> {
  if (!token) {
    return { success: false, error: 'Monobank API token is missing' };
  }

  // Convert amount to minor currency units (e.g. 100 UAH = 10000 kopecks)
  const amountInKopecks = Math.round(data.totalAmount * 100);

  const basketOrder = data.items.map(item => ({
    name: item.name,
    qty: item.quantity,
    sum: Math.round(item.price * item.quantity * 100),
    unit: 'шт',
  }));

  const payload = {
    amount: amountInKopecks,
    ccy: 980, // UAH (or currency code)
    merchantPaymInfo: {
      reference: data.orderNumber,
      destination: `Оплата заказа #${data.orderNumber}`,
      basketOrder,
    },
    redirectUrl: data.redirectUrl,
    webHookUrl: data.webhookUrl,
  };

  try {
    const res = await fetch('https://api.monobank.ua/api/merchant/invoice/create', {
      method: 'POST',
      headers: {
        'X-Token': token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const result: any = await res.json();
    if (res.ok && result.pageUrl) {
      return {
        success: true,
        invoiceId: result.invoiceId,
        pageUrl: result.pageUrl,
      };
    } else {
      return {
        success: false,
        error: result.errText || result.message || 'Failed to create Monobank invoice',
      };
    }
  } catch (err: any) {
    console.error('Monobank API error:', err);
    return { success: false, error: err.message || 'Monobank network error' };
  }
}
