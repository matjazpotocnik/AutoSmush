# Changelog

### 2.1.2 (2026-12-27)
- Use HTTPS for reSmush.it, skip SVGs, and reject downloads that don't match the original format and size.
- Fix optimizing copies of resized images.
- Fix the upload spinner and the **Optimized on upload** label.
- Keep CroppableImage optimization separate from other admin resizing.
- Respect manual settings and accept requests only from the admin module page.
- Prevent outdated CSS and JavaScript from being cached.
- Clarify defaults, backups and installed tools in the README.

### 2.1.1 (2026-12-05)
- When optimizing variations, skip files listed in the page's file or image fields, even if their names look like resized or cropped copies. You can still select an original image to optimize it.

### 2.1.0 (2026-11-19)
- Remove the ImageOptimizer PHP library and its Symfony dependencies. AutoSmush now runs local optimizers directly.
- Optimize JPEG, PNG and GIF with jpegoptim, Oxipng and gifsicle installed on your server. Windows executables are no longer bundled.
- Use the included SVGO helper with installed Node.js on Windows and Unix. SVG IDs are preserved by default.
- Run optimizers from a writable ProcessWire temporary directory and log more detail when a tool fails.
- Remove experimental optimization when reading an image URL.
- Rename **Engine** to **Where to optimize** and simplify setup instructions.
- Add the **Optimize Checked** action through a form hook so it does not depend on admin theme markup.

### 2.0.1 (2026-08-17)
- security: require POST + CSRF token + logged-in user for AJAX endpoints
- security: require superuser for bulk optimization
- security: verify page edit permission in onclickOptimize
- fix: dotted filenames misclassified as variations (getPageimage extension matching)
- fix: optimizeOnUrl stale variant detection via filemtime comparison
- fix: unique temp filenames to prevent concurrent request conflicts
- fix: backup failure now skips optimization instead of proceeding without backup
- fix: bulk error callback re-enables button when last request fails (AutoSmushPageEdit.js)
- fix: AJAX error callback key 'fail' → 'error' in bulk processing (AutoSmush.js)
- docs: correct PHPDoc

### 2.0.0 (2026-05-04)
- breaking change: module is namespaced, min PHP 8.1, min PW 3.0.212

### 1.1.6 (2020-01-07)
- support for webp (not considered as variation)

### 1.1.5 (2019-08-22)
- add support for exif data removal for reShmush.it

### 1.1.4 (2019-04-07)
- split "Automatic mode" to "Automatic mode in Admin" and "Automatic mode in Templates"
- add optimize on Pageimage->url()/add()/size()/width()/height()/crop() in "Automatic mode in Templates"
- fix count() warning on PHP 7.2
- removed svgo.exe binary as it's flagged as suspicious by some antivirus software

### 1.1.3 (2019-01-21)
- bug fix

### 1.1.2 (2018-03-09)
- support for AdminThemeUikit

### 1.1.1 (2017-11-29)
- support for svg (suggested by adrian)

### 1.1.0 (2017-09-03)
- bulk mode works on unlimited number of images 
- optimizing disabled in demo mode
- support for FieldtypeFieldsetPage

### 1.0.7 (2017-03-06)
- support for AdminThemeUikit

### 1.0.6 (2017-01-19)
- bug fix

### 1.0.5 (2016-12-13)
- optimizers chaining

### 1.0.4 (2016-12-06)
- remove dom php extension dependency
- add info about local optimizers
- add more paths to search for local optimizers

### 1.0.3 (2016-11-20)
- attempt to fix a bug that prevented uploading images to Pagefile

### 1.0.2 (2016-11-19)
- support for CroppableImage3

### 1.0.1 (2016-11-16)
- options settings

### 1.0.0 (2016-11-14)
- initial release
