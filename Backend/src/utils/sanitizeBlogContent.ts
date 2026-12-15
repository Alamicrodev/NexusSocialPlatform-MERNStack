// utils/sanitizeBlogContent.ts  (npm i sanitize-html && npm i -D @types/sanitize-html)
import sanitizeHtml from "sanitize-html"

//sanitizes the blog content(text) before creating a blog, to prevent any xss (cross site scripting)


const MEDIA_HOST = process.env.MEDIA_HOST || "https://res.cloudinary.com/" // ASSUMPTION: all uploads live here

export const sanitizeBlogContent = (html: string): string =>
  sanitizeHtml(html, {
    allowedTags: [
      "p", "br", "hr", "h1", "h2", "h3", "h4", "strong", "b", "em", "i", "u", "s",
      "code", "pre", "blockquote", "ul", "ol", "li", "a", "img", "video", "audio", "span",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title"],
      video: ["src", "controls"],
      audio: ["src", "controls"],
      pre: ["class"], code: ["class"], span: ["class"],
    },
    // only syntax-highlighting classes survive, never arbitrary ones
    allowedClasses: { pre: ["hljs", "language-*"], code: ["hljs", "language-*"], span: ["hljs-*"] },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer nofollow" }),
    },
    // drops media from anywhere but your own Cloudinary (no tracking pixels)
    exclusiveFilter: (frame) =>
      ["img", "video", "audio"].includes(frame.tag) &&
      !frame.attribs.src?.startsWith(MEDIA_HOST),
  })