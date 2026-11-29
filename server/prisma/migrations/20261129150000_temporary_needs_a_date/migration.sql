-- A temporary run needs a start date OR a closing date, not necessarily a start.
--
-- Some venues list a show that is already on by its closing date alone
-- (Triennale: "Fino al 17 gennaio 2027"). That is a real, dated run; we just
-- don't know when it began, and we don't guess. The old rule rejected these
-- rows outright, so the scraper skipped them.
--
-- Only loosens the rule, so the code still running during the deploy is fine:
-- every row it writes passes both the old and the new check.
--
-- Done in one transaction so there is no moment without a rule.

BEGIN;

ALTER TABLE "Exhibition" DROP CONSTRAINT "Exhibition_temporary_needs_start";

ALTER TABLE "Exhibition" ADD CONSTRAINT "Exhibition_temporary_needs_a_date"
  CHECK ("run" = 'PERMANENT' OR "startDate" IS NOT NULL OR "endDate" IS NOT NULL);

COMMIT;
