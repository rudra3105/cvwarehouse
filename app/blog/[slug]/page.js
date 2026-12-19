import { PostView, postMeta } from "@/components/PostPages";
export const dynamic = "force-dynamic";
export const generateMetadata = ({ params }) => postMeta("blog", params.slug);
export default function Page({ params }) { return <PostView type="blog" slug={params.slug} />; }
