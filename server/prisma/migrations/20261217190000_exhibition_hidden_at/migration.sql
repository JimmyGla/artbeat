-- A marker for shows a person hid on purpose, separate from `withdrawnAt`.
--
-- reconcile now clears `withdrawnAt` when a source lists a withdrawn show
-- again. A show hidden by hand is usually still listed, so it would come back;
-- `hiddenAt` is what keeps it hidden. `withdrawnAt` stays set on those rows and
-- is still the only column the app filters on, so the code running during the
-- deploy is unaffected.

ALTER TABLE "Exhibition" ADD COLUMN "hiddenAt" TIMESTAMP(3);

-- The one show hidden by hand so far: "La Pinacoteca si rinnova: Mantegna e
-- Bellini visti da Ermanno Olmi" (Pinacoteca di Brera, 2013 to 2030), a room
-- display arte.it lists as an exhibition. It was withdrawn on 2026-12-04 at
-- 19:56 UTC, when no refresh was running; every other withdrawal falls inside
-- one. Matched by its unique source URL, so this does nothing on a fresh
-- database.
UPDATE "Exhibition" SET "hiddenAt" = "withdrawnAt"
WHERE "sourceUrl" = 'https://www.arte.it/calendario-arte/milano/mostra-la-pinacoteca-si-rinnova-mantegna-e-bellini-visti-da-ermanno-olmi-5744'
  AND "withdrawnAt" IS NOT NULL;
