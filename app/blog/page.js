import { PostList, listMeta } from "@/components/PostPages";
export const dynamic = "force-dynamic";
export const generateMetadata = () => listMeta("blog");
export default function Page({ searchParams }) { return <PostList type="blog" searchParams={searchParams} />; }
