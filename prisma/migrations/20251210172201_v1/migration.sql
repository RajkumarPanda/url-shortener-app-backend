-- CreateTable
CREATE TABLE "UrlMapping" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "originalUrl" TEXT NOT NULL,
    "shortUrl" TEXT NOT NULL,
    "clicks" INTEGER NOT NULL DEFAULT 0
);

-- CreateIndex
CREATE UNIQUE INDEX "UrlMapping_id_key" ON "UrlMapping"("id");

-- CreateIndex
CREATE UNIQUE INDEX "UrlMapping_originalUrl_key" ON "UrlMapping"("originalUrl");

-- CreateIndex
CREATE UNIQUE INDEX "UrlMapping_shortUrl_key" ON "UrlMapping"("shortUrl");
