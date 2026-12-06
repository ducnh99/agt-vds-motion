# Asset Sourcing & Licensing Rules

1. **Authorized Open Sources Only**:
   - Wikimedia Commons, NASA Image & Video Library, NASA Earth Observatory, NOAA, ESA Sentinel-2 (CC BY-SA), Natural Earth, Openverse (commercial-safe licenses only).
   - **Never** scrape Google Images, download watermarked stock photos, or use photos of a different location to impersonate the target location.
2. **Mandatory 15-Field Asset Manifest (`asset-manifest.json`)**:
   - Record ID, title, source platform, original URL, local path, author/creator, license name (CC0, Public Domain, CC BY, CC BY-SA), commercial-use status, attribution string, resolution, aspect ratio, dHash, assigned scene, verification date, and notes.
3. **No Asset Reuse**:
   - Never reuse the same image across multiple scenes. Cropping, zooming, flipping, or color-grading the same photo does **not** count as a new image.
4. **Windows Networking Note**:
   - When downloading from Wikimedia Commons on Windows, prefer IPv4 (`curl.exe -4`) to avoid IPv6 timeouts.
