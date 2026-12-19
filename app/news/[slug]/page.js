import { PostView, postMeta } from "@/components/PostPages";
export const dynamic = "force-dynamic";
export const generateMetadata = ({ params }) => postMeta("news", params.slug);
export default function Page({ params }) { return <PostView type="news" slug={params.slug} />; }
