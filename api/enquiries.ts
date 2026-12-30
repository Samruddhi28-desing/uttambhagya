import {randomBytes} from 'node:crypto';

interface ApiRequest {
  method?: string;
  body?: Record<string, unknown> | string;
}

interface ApiResponse {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(body: unknown): void;
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export default function handler(req: ApiRequest, res: ApiResponse): void {
  if (req.method !== 'POST') {
    res.status(405).json({error: 'Method not allowed'});
    return;
  }

  let body: Record<string, unknown> = {};
  if (typeof req.body === 'string') {
    try {
      body = JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      res.status(400).json({error: 'Invalid JSON body'});
      return;
    }
  } else if (req.body && typeof req.body === 'object') {
    body = req.body;
  }

  const name = cleanString(body['name'], 120);
  const phone = cleanString(body['phone'], 40);
  const message = cleanString(body['message'], 1500);

  if (!name || !phone || !message) {
    res.status(400).json({error: 'Name, phone number, and message are required.'});
    return;
  }

  const enquiryId = `enq-${Date.now()}-${randomBytes(3).toString('hex')}`;
  res.status(201).json({success: true, enquiryId});
}
