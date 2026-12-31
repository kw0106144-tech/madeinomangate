// /api/me/partners — «شراكات صناعية» (functions/_lib/partners.js): the public state, the members' board, their posts and join requests.
// More specific than functions/api/me/[[path]].js, so Pages routes these paths here first.
import { handlePartners } from "../../../_lib/partners.js";
export const onRequest = ({ request, env }) => handlePartners(request, env);
