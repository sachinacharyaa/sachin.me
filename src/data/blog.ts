import fs from "fs";
import matter from "gray-matter";
import path from "path";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

type Metadata = {
  title: string;
  publishedAt: string;
  summary: string;
  image?: string;
  hidden?: boolean;
};

function getMDXFiles(dir: string) {
  return fs.readdirSync(dir).filter((file) => path.extname(file) === ".mdx");
}

export async function markdownToHTML(markdown: string) {
  const p = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(() => (tree: any) => {
      const visit = (node: any) => {
        if (node.tagName === "p" && node.children?.length === 1 && node.children[0].type === "text") {
          const text = node.children[0].value.trim();
          if (text === "σ(r_θ(x, y_w) − r_θ(x, y_l))" || text === "β D_KL(π | π_ref)") {
            node.properties = { ...(node.properties || {}), className: ["blog-equation"] };
          }
        }
        node.children?.forEach(visit);
      };
      visit(tree);
    })
    .use(rehypePrettyCode, {
      // https://rehype-pretty.pages.dev/#usage
      theme: {
        light: "min-light",
        dark: "min-dark",
      },
      keepBackground: false,
    })
    .use(rehypeStringify)
    .process(markdown);

  return p.toString();
}

function countWords(markdown: string) {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#*_>`]/g, " ");
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export async function getPost(slug: string) {
  const filePath = path.join("content", `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;
  let source = fs.readFileSync(filePath, "utf-8");
  const { content: rawContent, data: metadata } = matter(source);
  const content = await markdownToHTML(rawContent);
  return {
    source: content,
    metadata,
    slug,
    wordCount: countWords(rawContent),
  };
}

async function getAllPosts(dir: string) {
  let mdxFiles = getMDXFiles(dir);
  const posts = await Promise.all(
    mdxFiles.map(async (file) => {
      let slug = path.basename(file, path.extname(file));
      return getPost(slug);
    }),
  );
  return posts.filter(
    (post): post is NonNullable<typeof post> =>
      post !== null && !post.metadata.hidden
  );
}

export async function getBlogPosts() {
  return getAllPosts(path.join(process.cwd(), "content"));
}
