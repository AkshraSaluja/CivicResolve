import asyncio
import asyncpg
from app.core.config import settings

# Global cached pool variable and lock for async-safe lazy initialization
_pool = None
_pool_lock = asyncio.Lock()

async def get_pool():
    """
    Lazily creates and caches a single asyncpg connection pool.
    Reuses the pool on subsequent invocations.
    """
    global _pool
    if _pool is None:
        async with _pool_lock:
            if _pool is None:
                _pool = await asyncpg.create_pool(settings.DATABASE_URL)
    return _pool

async def fetch_recent_open_complaints(
    category: str, 
    lat: float, 
    lng: float, 
    radius_km: float = 0.5
) -> list:
    """
    Queries open (non-resolved) complaints of the same category
    within a specified radius (in kilometers) from the given coordinates.
    Computes distance using the Haversine formula directly in PostgreSQL.
    
    Returns a list of dictionaries, each containing:
    - id: UUID
    - description: str
    - location_lat: float
    - location_lng: float
    - created_at: datetime
    - distance: float
    """
    pool = await get_pool()
    
    # Normalize category input (e.g. 'Illegal Dumping' -> 'illegal_dumping')
    cleaned_category = category.lower().strip().replace(' ', '_')
    
    # Haversine formula query in SQL:
    # d = 2 * R * asin(sqrt(sin^2(Δlat/2) + cos(lat1)*cos(lat2)*sin^2(Δlon/2)))
    # R = 6371 (Earth radius in km)
    query = """
        SELECT 
            id, 
            description, 
            location_lat, 
            location_lng, 
            created_at,
            (2 * 6371 * asin(
                sqrt(
                    power(sin((radians(location_lat) - radians($1)) / 2), 2) +
                    cos(radians($1)) * cos(radians(location_lat)) *
                    power(sin((radians(location_lng) - radians($2)) / 2), 2)
                )
            )) AS distance
        FROM complaints
        WHERE status != 'resolved'
          AND category = $3
          AND location_lat IS NOT NULL
          AND location_lng IS NOT NULL
          AND (2 * 6371 * asin(
              sqrt(
                  power(sin((radians(location_lat) - radians($1)) / 2), 2) +
                  cos(radians($1)) * cos(radians(location_lat)) *
                  power(sin((radians(location_lng) - radians($2)) / 2), 2)
              )
          )) <= $4
        ORDER BY distance ASC;
    """
    
    rows = await pool.fetch(query, lat, lng, cleaned_category, radius_km)
    return [dict(row) for row in rows]
