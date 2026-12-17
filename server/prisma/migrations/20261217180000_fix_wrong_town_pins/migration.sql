-- Move three venues whose pin was geocoded to the wrong place.
--
-- The old geocoder took the first OpenStreetMap match without checking the
-- town, and "Milano" also names the province:
--   Museo Poldi Pezzoli    → Via Manzoni 12, Cusano Milanino       (9 km off)
--   Villa Necchi Campiglio → Via Mozart 14, Trezzano sul Naviglio  (13 km off)
--   Reggia di Monza        → Viale Lombardia, Monza                (4 km off)
--
-- The new values are what OpenStreetMap (Nominatim) returned on 2026-12-17 for
-- the stated address or the museum itself, with the town checked. Each update
-- matches the exact bad coordinates, so it does nothing on a fresh database or
-- to a row that has already been corrected.

UPDATE "Venue" SET "lat" = 45.4684748, "lng" = 9.1917804, "updatedAt" = now()
WHERE "name" = 'Museo Poldi Pezzoli' AND "lat" = 45.5477706 AND "lng" = 9.175727;

UPDATE "Venue" SET "lat" = 45.4682217, "lng" = 9.2018277, "updatedAt" = now()
WHERE "name" = 'Villa Necchi Campiglio' AND "lat" = 45.4159579 AND "lng" = 9.0475197;

UPDATE "Venue" SET "lat" = 45.5935048, "lng" = 9.2714146, "updatedAt" = now()
WHERE "name" = 'Reggia di Monza' AND "lat" = 45.5648863 AND "lng" = 9.243328;
