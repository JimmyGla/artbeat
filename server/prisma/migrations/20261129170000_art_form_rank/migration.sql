-- Which of a show's art forms is its main one.
--
-- The card and the map pin take their colour from a show's first art form,
-- but nothing stored an order: with two tags, the colour depended on the order
-- Postgres happened to return them in. 0 is the main medium.
--
-- Add-only, with a default, so the code still running during the deploy keeps
-- working: it neither reads nor writes the column. Existing links all start at
-- 0 (unordered, as before) until the next scrape or seed ranks them.
ALTER TABLE "ExhibitionArtForm" ADD COLUMN "rank" INTEGER NOT NULL DEFAULT 0;
