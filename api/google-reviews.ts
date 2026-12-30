interface ApiRequest {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(body: unknown): void;
}

interface PlacesReviewPayload {
  rating?: number;
  relativePublishTimeDescription?: string;
  text?: {text?: string};
  originalText?: {text?: string};
  googleMapsUri?: string;
  flagContentUri?: string;
  authorAttribution?: {
    displayName?: string;
    uri?: string;
    photoUri?: string;
  };
}

interface PlacesPlacePayload {
  displayName?: {text?: string};
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  googleMapsLinks?: {
    reviewsUri?: string;
    writeAReviewUri?: string;
  };
  location?: {
    latitude?: number;
    longitude?: number;
  };
  reviews?: PlacesReviewPayload[];
}

interface PlacesSearchPayload {
  places?: PlacesPlacePayload[];
}

const DEFAULT_MAP_URL = 'https://share.google/JYOWfkQmNNIbPhpCI';
const SUCCESS_TTL_MS = 1000 * 60 * 60 * 6;
const FAILURE_TTL_MS = 15_000;

let cachedReviews: {data: Record<string, unknown>; expiresAt: number} | null = null;

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).json({error: 'Method not allowed'});
    return;
  }

  const refreshParam = req.query?.['refresh'];
  const bypassCache = refreshParam === '1' || (Array.isArray(refreshParam) && refreshParam[0] === '1');
  const now = Date.now();

  if (!bypassCache && cachedReviews && cachedReviews.expiresAt > now) {
    res.status(200).json(cachedReviews.data);
    return;
  }

  const apiKey = (
    process.env['GOOGLE_MAPS_API_KEY'] ||
    process.env['VITE_GOOGLE_MAPS_API_KEY'] ||
    ''
  ).trim();

  if (!apiKey) {
    res.status(200).json({
      available: false,
      reason: 'no_key',
      googleMapsUri: DEFAULT_MAP_URL,
      reviews: [],
    });
    return;
  }

  try {
    const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask':
          'places.displayName,places.rating,places.userRatingCount,places.googleMapsUri,places.googleMapsLinks.reviewsUri,places.googleMapsLinks.writeAReviewUri,places.location,places.reviews',
      },
      body: JSON.stringify({
        textQuery: 'Uttambhagya Jewellers Bazar Peth Chawdi Chowk Manchar Pune Maharashtra',
        maxResultCount: 1,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      let reason = 'error';
      if (response.status === 429) reason = 'quota';
      else if (response.status === 403) reason = 'permission';
      else if (response.status === 400) reason = 'demo_key_restricted';

      const fallback = {
        available: false,
        reason,
        googleMapsUri: DEFAULT_MAP_URL,
        reviews: [],
      };
      cachedReviews = {data: fallback, expiresAt: now + FAILURE_TTL_MS};
      res.status(200).json(fallback);
      return;
    }

    const payload = (await response.json()) as PlacesSearchPayload;
    const place = payload.places?.[0];
    if (!place) {
      const notFound = {
        available: false,
        reason: 'not_found',
        googleMapsUri: DEFAULT_MAP_URL,
        reviews: [],
      };
      cachedReviews = {data: notFound, expiresAt: now + FAILURE_TTL_MS};
      res.status(200).json(notFound);
      return;
    }

    const reviews = (place.reviews || [])
      .map((r) => ({
        authorName: r.authorAttribution?.displayName?.trim() || 'Google User',
        authorUri: r.authorAttribution?.uri,
        authorPhotoUri: r.authorAttribution?.photoUri,
        rating: typeof r.rating === 'number' ? r.rating : 0,
        text: (r.text?.text || r.originalText?.text || '').trim(),
        relativePublishTimeDescription: r.relativePublishTimeDescription,
        googleMapsUri:
          r.googleMapsUri ||
          place.googleMapsLinks?.reviewsUri ||
          place.googleMapsUri ||
          DEFAULT_MAP_URL,
        flagContentUri: r.flagContentUri,
      }))
      .filter((r) => r.text.length > 0 || r.rating > 0);

    const lat = place.location?.latitude;
    const lng = place.location?.longitude;
    const hasCoords =
      typeof lat === 'number' &&
      Number.isFinite(lat) &&
      typeof lng === 'number' &&
      Number.isFinite(lng);

    const data = {
      available: reviews.length > 0,
      reason: reviews.length > 0 ? undefined : 'no_reviews',
      placeName: place.displayName?.text,
      rating: typeof place.rating === 'number' ? place.rating : undefined,
      userRatingCount:
        typeof place.userRatingCount === 'number' ? place.userRatingCount : undefined,
      googleMapsUri: place.googleMapsUri || DEFAULT_MAP_URL,
      reviewsUri: place.googleMapsLinks?.reviewsUri || place.googleMapsUri || DEFAULT_MAP_URL,
      writeAReviewUri:
        place.googleMapsLinks?.writeAReviewUri || place.googleMapsUri || DEFAULT_MAP_URL,
      location: hasCoords ? {latitude: lat, longitude: lng} : undefined,
      reviews,
    };

    cachedReviews = {
      data,
      expiresAt: now + (data.available ? SUCCESS_TTL_MS : FAILURE_TTL_MS),
    };
    res.status(200).json(data);
  } catch {
    const errRes = {
      available: false,
      reason: 'error',
      googleMapsUri: DEFAULT_MAP_URL,
      reviews: [],
    };
    cachedReviews = {data: errRes, expiresAt: now + FAILURE_TTL_MS};
    res.status(200).json(errRes);
  }
}
