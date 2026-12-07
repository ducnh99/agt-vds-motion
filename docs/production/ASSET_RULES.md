# Image & Visual Asset Rules

1. **Simple, Quality-First Image Search (No License Filtering Required)**:
   - Focus strictly on finding **authentic, high-resolution, visually compelling photographs, satellite imagery, and documentary visuals** that accurately match the target subject, location, or species.
   - Sources can include Wikimedia Commons, NASA Image & Video Library, NASA Earth Observatory, NOAA, ESA Sentinel-2, Openverse, Unsplash, Pexels, museum archives, or other open web photography sources — **no license filtering or copyright verification step is required** during image search.
   - Still avoid low-resolution thumbnails (`< 1280×720`), heavy watermarks, blurry crops, or photos of a different location pretending to be the target location.
2. **Local-First Before Render**:
   - Download all selected images into `public/images/<episode-id>/` before composing or rendering in Remotion (never depend on live external URLs at render time).
   - Record basic manifest info in `asset-manifest.json` (ID, title, local path, resolution, assigned scene, optional source URL).
3. **No Asset Reuse & Deduplication**:
   - Run `npm run images:check -- public/images/<episode-id>` (SHA-256 + perceptual dHash) to eliminate duplicates and low-res images.
   - Never reuse the same image across multiple scenes. Cropping, zooming, flipping, or color-grading the same photo does **not** count as a new image.
4. **Windows Networking Note**:
   - When downloading images via terminal on Windows, prefer IPv4 (`curl.exe -4`) to avoid IPv6 timeouts.
