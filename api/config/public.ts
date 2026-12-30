interface ApiRequest {
  method?: string;
}

interface ApiResponse {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(body: unknown): void;
}

export default function handler(_req: ApiRequest, res: ApiResponse): void {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  const googleMapsApiKey = (
    process.env['GOOGLE_MAPS_API_KEY'] ||
    process.env['VITE_GOOGLE_MAPS_API_KEY'] ||
    ''
  ).trim();
  res.status(200).json({googleMapsApiKey});
}
