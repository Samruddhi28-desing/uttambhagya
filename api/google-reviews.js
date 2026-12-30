const DEFAULT_MAP_URL = 'https://share.google/JYOWfkQmNNIbPhpCI';
const SUCCESS_TTL_MS = 1000 * 60 * 60 * 6;
const FAILURE_TTL_MS = 15_000;

let cachedReviews = null;

function sendJson(res, statusCode, body) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.end(JSON.stringify(body));
}

function getRefreshFlag(req) {
  if (req && req.query && (req.query.refresh === '1' || (Array.isArray(req.query.refresh) && req.query.refresh[0] === '1'))) {
    return true;
  }
  try {
    const parsedUrl = new URL((req && req.url) || '/', 'http://localhost');
    return parsedUrl.searchParams.get('refresh') === '1';
  } catch {
    return false;
  }
}

module.exports = async function handler(req, res) {
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const bypassCache = getRefreshFlag(req);
  const now = Date.now();

  if (!bypassCache && cachedReviews && cachedReviews.expiresAt > now) {
    sendJson(res, 200, cachedReviews.data);
    return;
  }

  const apiKey = (
    process.env.GOOGLE_MAPS_API_KEY ||
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    ''
  ).trim();

  if (!apiKey) {
    sendJson(res, 200, {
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
      cachedReviews = { data: fallback, expiresAt: now + FAILURE_TTL_MS };
      sendJson(res, 200, fallback);
      return;
    }

    const payload = await response.json();
    const place = payload && Array.isArray(payload.places) ? payload.places[0] : null;
    if (!place) {
      const notFound = {
        available: false,
        reason: 'not_found',
        googleMapsUri: DEFAULT_MAP_URL,
        reviews: [],
      };
      cachedReviews = { data: notFound, expiresAt: now + FAILURE_TTL_MS };
      sendJson(res, 200, notFound);
      return;
    }

    const rawReviews = Array.isArray(place.reviews) ? place.reviews : [];
    const reviews = rawReviews
      .map((r) => ({
        authorName: (r && r.authorAttribution && typeof r.authorAttribution.displayName === 'string' && r.authorAttribution.displayName.trim()) || 'Google User',
        authorUri: r && r.authorAttribution ? r.authorAttribution.uri : undefined,
        authorPhotoUri: r && r.authorAttribution ? r.authorAttribution.photoUri : undefined,
        rating: r && typeof r.rating === 'number' ? r.rating : 0,
        text: ((r && r.text && r.text.text) || (r && r.originalText && r.originalText.text) || '').trim(),
        relativePublishTimeDescription: r ? r.relativePublishTimeDescription : undefined,
        googleMapsUri:
          (r && r.googleMapsUri) ||
          (place.googleMapsLinks && place.googleMapsLinks.reviewsUri) ||
          place.googleMapsUri ||
          DEFAULT_MAP_URL,
        flagContentUri: r ? r.flagContentUri : undefined,
      }))
      .filter((r) => r.text.length > 0 || r.rating > 0);

    const lat = place.location && place.location.latitude;
    const lng = place.location && place.location.longitude;
    const hasCoords =
      typeof lat === 'number' &&
      Number.isFinite(lat) &&
      typeof lng === 'number' &&
      Number.isFinite(lng);

    const data = {
      available: reviews.length > 0,
      reason: reviews.length > 0 ? undefined : 'no_reviews',
      placeName: place.displayName ? place.displayName.text : undefined,
      rating: typeof place.rating === 'number' ? place.rating : undefined,
      userRatingCount: typeof place.userRatingCount === 'number' ? place.userRatingCount : undefined,
      googleMapsUri: place.googleMapsUri || DEFAULT_MAP_URL,
      reviewsUri: (place.googleMapsLinks && place.googleMapsLinks.reviewsUri) || place.googleMapsUri || DEFAULT_MAP_URL,
      writeAReviewUri:
        (place.googleMapsLinks && place.googleMapsLinks.writeAReviewUri) || place.googleMapsUri || DEFAULT_MAP_URL,
      location: hasCoords ? { latitude: lat, longitude: lng } : undefined,
      reviews,
    };

    cachedReviews = {
      data,
      expiresAt: now + (data.available ? SUCCESS_TTL_MS : FAILURE_TTL_MS),
    };
    sendJson(res, 200, data);
  } catch {
    const errRes = {
      available: false,
      reason: 'error',
      googleMapsUri: DEFAULT_MAP_URL,
      reviews: [],
    };
    cachedReviews = { data: errRes, expiresAt: now + FAILURE_TTL_MS };
    sendJson(res, 200, errRes);
  }
};
