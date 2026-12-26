

import { mergeAttributes, Node } from "@tiptap/core";

const makeMediaNode = (name: "video" | "audio") =>
  Node.create({
    name,
    group: "block",
    atom: true,
    draggable: true,
    addAttributes() {
      return { src: { default: null } };
    },
    parseHTML() {
      return [{ tag: name }];
    },
    renderHTML({ HTMLAttributes }) {
      return [name, mergeAttributes(HTMLAttributes, { controls: "true" })];
    },
  });

export const VideoNode = makeMediaNode("video");
export const AudioNode = makeMediaNode("audio");