# AutoSmush

AutoSmush makes ProcessWire image files smaller. It can optimize uploads and resized images automatically, optimize one image at a time, or process existing images across the site.

## Quick setup

Requires ProcessWire 3.0.212 or later and PHP 8.1 or later.

1. Copy AutoSmush to `/site/modules/AutoSmush`. In ProcessWire Admin, open **Modules**, click **Refresh**, then **Install**.
2. In the AutoSmush settings, pick when to optimize and choose **Where to optimize** for each section you use.
3. To start automatically optimizing uploads, open **Automatic optimization**, enable **Optimize images uploaded in Admin**, and save.

## Where to optimize

| Choice | What happens |
| --- | --- |
| **Online with reSmush.it** | AutoSmush sends JPEG, PNG and GIF images under 5 MB to reSmush.it and downloads the optimized image. Choose this only for images you are comfortable sending to a third party. The free API is for personal use. For business or commercial use, contact reSmush.it. [reSmush.it terms](https://resmush.it/terms-and-conditions/) |
| **On this server** | Images stay on your server and are processed using the optimizing tools available on the web server. Install the tools for the image formats you use. |

reSmush.it is the default optimizer in all three modes. On a fresh install, only manual optimization is enabled; images are not sent until someone uses an optimization action or enables automatic optimization.

## When to optimize

| Setting | What it does |
| --- | --- |
| **Automatic optimization** | In Admin, optimize uploads or resized and cropped copies, including thumbnails. From template code, optimize images when they’re added, resized or cropped. |
| **Manual optimization** | Add an **Optimize** action to the page editor, the variations dialog, or both. |
| **Bulk optimization** | Optimize existing images or their resized copies on selected pages or across the site. |

Only automatic Admin uploads can keep a backup. **Keep a backup of images uploaded in Admin** saves a copy such as `photo-autosmush_original.jpg` alongside the image before optimization. The copy keeps the original metadata and follows the same file access rules. **JPG quality** defaults to 90. Lower values can make files smaller at the cost of image quality.

If an image fails to optimize, check **Setup → Logs → autosmush**.

## Run bulk optimization

1. Under **Bulk optimization**, choose **Where to optimize** and select **Optimize existing images**, **Optimize resized copies**, or both.
2. Use **Filter images by page** to narrow the run. Leave the filter blank for a sitewide run.
3. Click **Save**, then **Start bulk optimization**.

**Bulk optimization replaces image files in place.**

## Set up optimization tools

Install the optimization tools on the web server:

| Format | Install |
| --- | --- |
| JPEG | [jpegoptim](https://github.com/tjko/jpegoptim) |
| PNG | [Oxipng](https://github.com/oxipng/oxipng) |
| GIF | [gifsicle](https://www.lcdf.org/gifsicle/) |
| SVG | [Node.js](https://nodejs.org/) |

On Windows, use native `.exe` files. AutoSmush ships its SVGO helper for both Windows and Unix. It uses the installed Node.js runtime and preserves SVG IDs by default.

PHP must allow `proc_open()`, `proc_get_status()`, `proc_terminate()`, `proc_close()` and `hrtime()`. See **Image optimizers installed on this server** in the AutoSmush module settings for the search paths.

## License and support

[MIT license](LICENSE). Copyright © 2016–2026 Roland Toth and Matjaž Potočnik.

[ProcessWire support thread](https://processwire.com/talk/topic/14818-auto-smush/)
