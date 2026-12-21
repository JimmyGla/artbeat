-- New kinds of place (public art, architecture) and a FAIR format, for the
-- master list of Milan art places.
--
-- Add-only: no row changes, so the code still running during the deploy is
-- unaffected. Don't use the new values in this file: Postgres can't use an
-- enum value in the transaction that adds it.
ALTER TYPE "VenueKind" ADD VALUE 'PUBLIC_ART';
ALTER TYPE "VenueKind" ADD VALUE 'ARCHITECTURE';

ALTER TYPE "ExhibitionFormat" ADD VALUE 'FAIR';
