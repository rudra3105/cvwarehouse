import { PostList, listMeta } from "@/components/PostPages";
export const dynamic = "force-dynamic";
export const generateMetadata = () => listMeta("news");
export default function Page({ searchParams }) { return <PostList type="news" searchParams={searchParams} />; }
