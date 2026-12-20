# obolTUBE

Independent, bilingual media-post prototype for OBOLON ARCHIVE.

Add or edit posts in `posts.js`: give each item a unique ID, a type (`image` or `video`), and its relative media path. Supply optional localized title, uploader, date, views, description, alt text, or a still-image `thumbnail`. Missing metadata displays as Unknown. A video without a thumbnail uses its paused first frame in the feed.

Posts open at `#post/<id>`, with native video controls or the original image. The shared archive-language preference is preserved. No accounts, comments, uploads or backend are implemented.
