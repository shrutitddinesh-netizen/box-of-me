# Previous hero (before "A Box of Me")

![Previous hero](screenshot-desktop.png)

The earlier home page hero: an open notebook with "Hey — There!", a pinned photo, a pencil, a chrome halo ring,
sparkles, a lily and a polaroid over a sky gradient, with a "Product Designer ↗" pill and a "Resume" sticky note.

## It is still in Framer

Nothing was deleted. In the Framer project **Shruti's Portfolio**, on the home page (`/`), inside the hero frame
(the sticky frame at the top of each breakpoint):

| Layer | State now | What it is |
| --- | --- | --- |
| `Hero-bg` | hidden | sky gradient background image |
| `Hero Collage` (component instance) | hidden | the notebook collage. Component variants: Chaos, Clean, Mobile, Laptop, Laptop Clean |
| `Hero Section` (code component, `HeroSection.tsx`) | hidden (already hidden before) | an older coded version of the hero |
| `Box of Me hero` (code component) | **visible** | the current 3D hero |

### To switch back

1. Select the `Box of Me hero` layer in the hero frame and hide it (or delete it).
2. Show `Hero-bg` and `Hero Collage` again, on each breakpoint (Desktop, Laptop, Tablet, Phone).
3. Set the hero frame back to its old size: height `1010px` on Desktop (`100vh` on Laptop/Tablet, `760px` on Phone)
   with `120px` top padding.
4. Optionally delete the `Hero spacer` frame that sits right after the hero.

Framer's own version history (top-left menu → Version History) also has every earlier version of the site.

## Text in the old hero

- Hey
- — There!
- Product Designer ↗
- Interaction/ Product designer
- Shruti Dinesh · Work · Resume · Contact

## Image assets used (hosted on Framer)

- Background: https://framerusercontent.com/images/1AwmbfHKBpdUg2ZxN6OfBgfyZCY.webp
- https://framerusercontent.com/images/2QpMHRvNn4XlO7OtY9Um1QyMSfI.webp
- https://framerusercontent.com/images/epTKXgyFZ2X7GCY3mbSrgWtbLzY.webp
- Halo ring: https://framerusercontent.com/images/F9FIBShpJdjXTVWQs7f8ZK0m3yY.png
- https://framerusercontent.com/images/vAw2gafVentnOn3HLog1PDyW6k.png
- https://framerusercontent.com/images/a0CJXeGtDuVrU1kaoSO2QWw7mY0.webp
- https://framerusercontent.com/images/cKw2P7iRPPvpnuYX0RNUylc8UE.webp
- https://framerusercontent.com/images/Y50BqrGnhPqo1jcxYdPhSxSOo.webp
- https://framerusercontent.com/images/ESWYIa9ztURDgT7GM1yA6b9JMdc.png
- https://framerusercontent.com/images/Q2rdSuyBg17eaPxqWm2XCXei3g.png
- Pencil scribble: https://framerusercontent.com/images/jo2Dhjrteidahbw7bpnjj3syA.png
- https://framerusercontent.com/images/dhlml4GNY42ASEglgMKkv28d54.png
- Stamp tape: https://framerusercontent.com/images/VIjbsZFrcAzeVbFeNIzgTMyMbMg.png
- https://framerusercontent.com/images/ZPzabePMyLTalE3jqauMIqYAO5g.png
- https://framerusercontent.com/images/66JtHuV9mikZt0aw6JTfn6uyE.png
- Logo mark: https://framerusercontent.com/images/IPqwoOcjqDjh7hR0zIg9lXflZRY.png
- Portrait: https://framerusercontent.com/images/5bY25WYsoJSxaz0YSdEVfr9Bs.png
- Binder clip: https://framerusercontent.com/images/6hQeNraqdtkIz0aQg13UKtnwSc.png
- https://framerusercontent.com/images/YKGe4WbFrZB6dwv8VUQJZwlmyBA.png
- Headphones: https://framerusercontent.com/images/bjPLZNGEUzT6pB2zRrVhVovwH8.png
- https://framerusercontent.com/images/Yc5zDsCLPEygfLoblJoiGWqFDJw.png
- Vinyl (mobile): https://framerusercontent.com/images/a5MEzAvFERu0M6cIndh1YMrS0.svg
