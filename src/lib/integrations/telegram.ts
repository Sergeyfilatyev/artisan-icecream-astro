export interface TelegramNotificationData {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryAddress: string;
  deliveryNotes?: string;
  totalAmount: number;
  items: { name: string; quantity: number; price: number }[];
  paymentStatus?: string;
  deliveryMethod?: string;
}

/**
 * Sends a rich formatted order notification to a Telegram Chat/Channel
 */
export async function sendTelegramOrderNotification(
  token: string,
  chatId: string,
  data: TelegramNotificationData
): Promise<{ success: boolean; error?: string }> {
  if (!token || !chatId) {
    return { success: false, error: 'Telegram bot token or chat ID is missing' };
  }

  const itemsList = data.items
    .map(
      (item, idx) =>
        `  ${idx + 1}. <b>${item.name}</b> × ${item.quantity} шт = <code>${item.price * item.quantity} ₽</code>`
    )
    .join('\n');

  const text = `
🎉 <b>НОВЫЙ ЗАКАЗ: #${data.orderNumber}</b>
━━━━━━━━━━━━━━━━━━━━
👤 <b>Клиент:</b> ${data.customerName}
📞 <b>Телефон:</b> <a href="tel:${data.customerPhone}">${data.customerPhone}</a>
${data.customerEmail ? `✉️ <b>Email:</b> ${data.customerEmail}\n` : ''}📍 <b>Доставка:</b> ${data.deliveryAddress}
${data.deliveryNotes ? `💬 <b>Комментарий:</b> <i>${data.deliveryNotes}</i>\n` : ''}
🍨 <b>Состав заказа:</b>
${itemsList}

💰 <b>ИТОГО К ОПЛАТЕ:</b> <b>${data.totalAmount} ₽</b>
💳 <b>Статус оплаты:</b> ${data.paymentStatus === 'paid' ? '✅ Оплачено онлайн' : '⏳ Ожидает оплаты / При получении'}
━━━━━━━━━━━━━━━━━━━━
⏰ <i>${new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' })}</i>
`.trim();

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    const result: any = await res.json();
    if (result.ok) {
      return { success: true };
    } else {
      return { success: false, error: result.description || 'Failed to send Telegram message' };
    }
  } catch (err: any) {
    console.error('Telegram notification error:', err);
    return { success: false, error: err.message || 'Telegram network error' };
  }
}

/**
 * Sends a test ping message from Admin Settings
 */
export async function sendTelegramTestPing(token: string, chatId: string) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: `⚡ <b>Astro CMS: Тестовое уведомление</b>\n\nИнтеграция с Telegram настроена успешно! Бот готов присылать заказы в этот чат. 🍨`,
        parse_mode: 'HTML',
      }),
    });
    return await res.json();
  } catch (e: any) {
    return { ok: false, description: e.message };
  }
}
