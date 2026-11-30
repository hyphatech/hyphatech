export const organization = {
  "@type": "Organization",
  "@id": "https://hyphatech.io/#organization",
  name: "Hypha",
  legalName: "Hypha Technologies Ltd",
  url: "https://hyphatech.io/",
  logo: "https://hyphatech.io/apple-touch-icon.png",
  sameAs: ["https://github.com/hyphatech", "https://hypha.pub/"],
};

export const website = {
  "@type": "WebSite",
  "@id": "https://hyphatech.io/#website",
  name: "Hypha Technologies",
  alternateName: ["Hypha", "hyphatech.io"],
  url: "https://hyphatech.io/",
  publisher: { "@id": organization["@id"] },
};

const parents: Record<string, string> = { "/stack/": "Hypha Stack" };
export const page = (url: URL, title: string, description: string) => {
  const name = title.split(" · ")[0]!;
  const steps = url.pathname.split("/").filter(Boolean);
  const crumbs = [
    { name: "Hypha", item: website.url },
    ...steps.map((_, i) => {
      const at = `/${steps.slice(0, i + 1).join("/")}/`;
      return { name: i === steps.length - 1 ? name : (parents[at] ?? name), item: new URL(at, url).href };
    }),
  ];
  return {
    "@type": "WebPage",
    "@id": `${url.href}#webpage`,
    url: url.href,
    name: title,
    description,
    isPartOf: { "@id": website["@id"] },
    publisher: { "@id": organization["@id"] },
    ...(steps.length > 0 && {
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.item })),
      },
    }),
  };
};

export const service = (name: string, url: string, description: string) => ({
  "@type": "Service",
  name,
  url,
  description,
  provider: { "@id": organization["@id"] },
});
