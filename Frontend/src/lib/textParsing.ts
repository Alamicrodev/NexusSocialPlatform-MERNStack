
const TAG_PATTERN = /(#\w+|@\w+)/g

export function extractHashtags(text: string): string[] {
  const matches = text.match(/#(\w+)/g) ?? []
  return [...new Set(matches.map((m) => m.slice(1).toLowerCase()))]
}
// for each match like "#Coding", .slice(1) drops the leading #, giving "Coding", then .toLowerCase() normalizes it to "coding".

export function extractMentionUsernames(text: string): string[] {
  const matches = text.match(/@(\w+)/g) ?? []
  return [...new Set(matches.map((m) => m.slice(1)))]
}

export function splitTextForDisplay(text: string): string[] {
  return text.split(TAG_PATTERN).filter(Boolean)   //.filter(Boolean is for removing falsee values)
}
//split the text whereever the pattern matches, but also include the matches because the regex also includes (...), then remove the falsee values eg "", 
//filter() intakes any function that intakes the values and returns true or false, true keeps and false removes the values. 
//Boolean will intake each segment and return false for falsee values, and filter will then filter them out. 


//understanding regex pattern uptop 
//#\w+ matches a # followed by one or more "word characters" (\w = letters, digits, underscore) — i.e., a hashtag like #coding.
//@\w+ — same idea for mentions, like @mohid
//| — alternation: match either pattern.
// (...) — a capturing group around the whole alternation. This is the important part for what happens next.
// g — global flag: find all matches in the string, not just the first.


//we use this to parse file name from its cloudinary public id.
export function labelFromPublicId(publicId: string, fallbackIndex: number): string {
  const lastSegment = publicId.split('/').pop() ?? ''
  // Cloudinary often appends a random suffix like "_a1b2c3" — strip trailing hash-looking segments
  const cleaned = lastSegment.replace(/_[a-z0-9]{6,}$/i, '')
  return cleaned || `Document ${fallbackIndex + 1}`
}


