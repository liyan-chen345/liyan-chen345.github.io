// Settings shared by every post in this folder.
export default {
  layout: "post.njk",
  tags: ["posts"],
  eleventyComputed: {
    permalink: ({ page }) => `/blog/${page.fileSlug}/`,
  },
};
