# Source releases and app updates

The app checks `https://vds-motion.eiracore.com/api/releases/latest.json` at startup. It shows an Update button next to the sidebar version when a newer signed release exists. Clicking it opens the update screen and starts the update. Versions & updates is also available from the sidebar for checking or retrying.

## Publishing

1. Set the same version in root and Studio `package.json` and both lockfiles. Use `major.minor.patch`.
2. Run root and Studio typechecks, updater tests and other checks appropriate to the change.
3. Run `npm run release:pack -- --notes="Release notes"`. No production build is included. Git tracked and untracked source files are selected using Git ignore rules; tracked ignored files, secrets, runtime data, media and dependencies are excluded. Review the file list in `config/source-files.json` before publication.
4. Upload `releases/<version>/v001.zip` (for 0.0.1; 0.0.2 uses v002.zip) to `/var/www/vds-motion/builds/`, using a temporary filename and an atomic rename. Never overwrite a published ZIP.
5. Upload the matching signed `latest.json` to `/var/www/vds-motion/api/releases/latest.json` **last**, also with an atomic rename. Keep older ZIPs available. A static Nginx JSON endpoint is the version API; PM2 is not required for hosting releases.
6. Verify the public ZIP checksum and the signed manifest from HTTPS.

`releases/` and `.updates/` are ignored by Git and excluded from releases. The Ed25519 private signing key is `.updates/signing-private.pem`, or a path supplied through `VDS_RELEASE_PRIVATE_KEY`. **Back up this key securely outside the project.** Clients trust `config/release-public.pem`; losing or replacing the private key requires a separately planned trust migration. Never upload the private key with a release. Only the matching public key ships to users.

The first release is 0.0.1. Opening 0.0.1 when the server publishes 0.0.1 must not offer an update. Test the full update flow after publishing 0.0.2.

## Runtime and recovery

For a fresh source ZIP, extract it to a writable application folder, run `npm ci` in that folder and `npm --prefix studio ci`, then launch with `npm start`. Follow `SETUP.md` for Python, FFmpeg and VieNeu model setup; these are intentionally not distributed in the source ZIP.

Start the app with `npm start`, START.bat or the supplied shell launchers. The independent Node launcher supervises the Studio child process tree. Starting only the backend or `npm --prefix studio run dev` does not enable automatic installation; the screen asks the user to restart through the launcher.

The launcher downloads the signed package while Studio stays open. It checks the manifest signature, fixed HTTPS origin, SHA-256, size, archive paths, symlinks and package version. Rendering/TTS jobs and locked Agent sessions block updates. New jobs are blocked during updates.

Before replacing code it stops Studio, saves existing managed files and moves affected `node_modules` directories into the backup. It applies source files, removes files managed by the prior release that no longer exist, and runs `npm ci` in root/Studio when their manifests or lockfiles changed. It restarts and checks both the backend version/health and web server. On failure it restores source and prior dependencies and starts the old version. An interrupted transaction is restored on the next launcher start.

Backups and update state live in `.updates/runs/`; dependency installation output is `.updates/install.log`. Backups are retained for manual recovery and can be large. The updater does not modify projects, downloaded media, rendered videos, local environment files, Python environments or TTS models. Python dependency changes are detected from standard dependency manifests and require explicit manual setup; there is no automatic model download or environment migration in this release. No application data migrations are run automatically.

## Server

- DNS: A record `vds-motion` -> `103.82.21.216`.
- Web root: `/var/www/vds-motion`.
- Nginx site: `/etc/nginx/sites-available/vds-motion.eiracore.com`.
- HTTP template: `deploy/vds-motion.nginx.conf`.
- After DNS resolves, obtain/install TLS with Certbot for `vds-motion.eiracore.com`; verify `nginx -t` before reloading. Do not modify other sites.
- The app intentionally refuses insecure HTTP update downloads.
