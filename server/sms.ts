import type { SmsDeliveryStatus, SmsGatewayInfo } from '../src/types/campus.js';

let cachedEskizToken = '';
let cachedEskizExpiresAt = 0;

export function normalizeUzPhone(phone: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 9) return `998${digits}`;
  if (digits.length === 12 && digits.startsWith('998')) return digits;
  return digits;
}

export function isSmsGatewayConfigured(): SmsGatewayInfo {
  if (process.env.ESKIZ_EMAIL && process.env.ESKIZ_PASSWORD) {
    return { configured: true, provider: 'eskiz' };
  }
  if (process.env.SMS_WEBHOOK_URL) {
    return { configured: true, provider: 'webhook' };
  }
  return { configured: false, provider: 'none' };
}

async function getEskizToken(): Promise<string> {
  if (cachedEskizToken && Date.now() < cachedEskizExpiresAt) {
    return cachedEskizToken;
  }
  const email = process.env.ESKIZ_EMAIL || '';
  const password = process.env.ESKIZ_PASSWORD || '';
  const res = await fetch('https://notify.eskiz.uz/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = (await res.json()) as { data?: { token?: string }; message?: string };
  if (!res.ok || !data?.data?.token) {
    throw new Error(data?.message || 'Eskiz auth xatoligi');
  }
  cachedEskizToken = data.data.token;
  cachedEskizExpiresAt = Date.now() + 20 * 24 * 60 * 60 * 1000;
  return cachedEskizToken;
}

export async function dispatchRealSms(
  toPhone: string,
  body: string,
  senderPhones: string[]
): Promise<{
  status: SmsDeliveryStatus;
  provider: 'eskiz' | 'webhook' | 'manual_sms';
  error?: string;
}> {
  const cleanDigits = normalizeUzPhone(toPhone);
  if (!cleanDigits || cleanDigits.length < 9) {
    return {
      status: 'pending_gateway',
      provider: 'manual_sms',
      error: "Telefon raqami kiritilmagan",
    };
  }

  const gw = isSmsGatewayConfigured();
  if (!gw.configured) {
    return {
      status: 'pending_gateway',
      provider: 'manual_sms',
    };
  }

  if (gw.provider === 'eskiz') {
    try {
      const token = await getEskizToken();
      const from = process.env.ESKIZ_FROM || '4546';
      const res = await fetch('https://notify.eskiz.uz/api/message/sms/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mobile_phone: cleanDigits,
          message: body,
          from,
        }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { message?: string };
        return {
          status: 'failed',
          provider: 'eskiz',
          error: errData?.message || `HTTP ${res.status}`,
        };
      }
      return { status: 'sent_gateway', provider: 'eskiz' };
    } catch (err: unknown) {
      return {
        status: 'failed',
        provider: 'eskiz',
        error: err instanceof Error ? err.message : 'Eskiz xatoligi',
      };
    }
  }

  if (gw.provider === 'webhook' && process.env.SMS_WEBHOOK_URL) {
    try {
      const res = await fetch(process.env.SMS_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: `+${cleanDigits}`,
          message: body,
          senderPhones,
        }),
      });
      if (!res.ok) {
        return {
          status: 'failed',
          provider: 'webhook',
          error: `Webhook HTTP ${res.status}`,
        };
      }
      return { status: 'sent_gateway', provider: 'webhook' };
    } catch (err: unknown) {
      return {
        status: 'failed',
        provider: 'webhook',
        error: err instanceof Error ? err.message : 'Webhook xatoligi',
      };
    }
  }

  return { status: 'pending_gateway', provider: 'manual_sms' };
}
