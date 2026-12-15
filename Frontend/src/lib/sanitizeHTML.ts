import DOMPurify from "dompurify";


const MEDIA_HOST = import.meta.env.MEDIA_URL || "https://res.cloudinary.com/"; // same assumption as the backend


let configured = false;
const configure = () => {
  if (configured) return;
  configured = true;

  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    // links: always new tab, never leak the opener
    if (node.tagName === "A") {
      node.setAttribute("target", "_blank");
      node.setAttribute("rel", "noopener noreferrer nofollow");
    }

    // classes: only syntax-highlight tokens, never app utility classes
    const cls = node.getAttribute("class");
    if (cls) {
      const kept = cls.split(/\s+/).filter((c) => /^(hljs|language-)/.test(c));
      if (kept.length) node.setAttribute("class", kept.join(" "));
      else node.removeAttribute("class");
    }

    // media: own CDN only
    if (["IMG", "VIDEO", "AUDIO"].includes(node.tagName)) {
      if (!node.getAttribute("src")?.startsWith(MEDIA_HOST)) node.remove();
    }
  });
};

export const sanitizeBlogHtml = (dirty: string): string => {
  configure();
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [
      "p", "br", "hr", "h1", "h2", "h3", "h4", "strong", "b", "em", "i", "u", "s",
      "code", "pre", "blockquote", "ul", "ol", "li", "a", "img", "video", "audio", "span",
    ],
    ALLOWED_ATTR: ["href", "target", "rel", "src", "alt", "title", "controls", "class"],
    ALLOW_DATA_ATTR: false,
  });
};