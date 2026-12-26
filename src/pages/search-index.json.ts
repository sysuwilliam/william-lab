import { getCollection } from "astro:content";
import { withSiteBase } from "../site.config";

export const prerender = true;

export async function GET() {
  const [articles, projects, resources] = await Promise.all([
    getCollection("articles", ({ data }) => !data.draft),
    getCollection("projects", ({ data }) => !data.draft && !data.private && !data.tags.includes("private")),
    getCollection("resources", ({ data }) => !data.draft)
  ]);
  const entries = [
    ...articles.map(({ id, data }) => ({
      title: data.title, description: data.description, tags: [...data.tags, ...(data.series ? [data.series] : [])],
      section: "文章", href: withSiteBase("articles/" + id + "/"), date: data.date.valueOf()
    })),
    ...projects.map(({ id, data }) => ({
      title: data.title, description: data.description, tags: [...data.tags, ...data.stack],
      section: "项目", href: withSiteBase("projects/" + id + "/"), date: data.date.valueOf()
    })),
    ...resources.map(({ data }) => ({
      title: data.title, description: data.description, tags: data.tags,
      section: "资源", href: data.url.startsWith("/") ? withSiteBase(data.url) : data.url, date: data.date.valueOf()
    }))
  ];
  return new Response(JSON.stringify(entries), {
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}
