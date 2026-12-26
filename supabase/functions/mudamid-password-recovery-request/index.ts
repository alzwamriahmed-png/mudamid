import { createClient } from "npm:@supabase/supabase-js@2";
const ALLOWED_ORIGINS=new Set(["https://alzwamriahmed-png.github.io"]);
function headersFor(origin:string|null):HeadersInit{
 const h:Record<string,string>={"Content-Type":"application/json","Cache-Control":"no-store, max-age=0","Pragma":"no-cache","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
 if(origin&&ALLOWED_ORIGINS.has(origin)){h["Access-Control-Allow-Origin"]=origin;h["Vary"]="Origin";} return h;
}
function reply(req:Request,status:number,body:Record<string,unknown>){return new Response(JSON.stringify(body),{status,headers:headersFor(req.headers.get("origin"))});}
async function readBody(req:Request):Promise<Record<string,unknown>>{
 if((req.headers.get("content-type")??"").split(";")[0].trim().toLowerCase()!=="application/json")throw new Error("invalid_request");
 const len=req.headers.get("content-length");if(len!==null&&(!Number.isSafeInteger(Number(len))||Number(len)<0||Number(len)>2048))throw new Error("invalid_request");
 if(!req.body)throw new Error("invalid_request");const reader=req.body.getReader(),chunks:Uint8Array[]=[];let total=0;
 while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>2048){await reader.cancel();throw new Error("invalid_request");}chunks.push(value);}
 const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength;}
 const v=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));if(!v||typeof v!=="object"||Array.isArray(v))throw new Error("invalid_request");return v as Record<string,unknown>;
}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin");if(origin&&!ALLOWED_ORIGINS.has(origin))return reply(req,403,{error:"origin_not_allowed"});
 if(req.method==="OPTIONS")return new Response("ok",{status:204,headers:headersFor(origin)});if(req.method!=="POST")return reply(req,405,{error:"method_not_allowed"});
 try{
  const body=await readBody(req),url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??Deno.env.get("SUPABASE_SECRET_KEY");
  if(!url||!key)return reply(req,503,{error:"recovery_service_unavailable"});const admin=createClient(url,key,{auth:{autoRefreshToken:false,persistSession:false}});
  if(body.action==="request"){
   const identifier=typeof body.identifier==="string"?body.identifier.trim():"";if(identifier.length<2||identifier.length>254)return reply(req,400,{error:"invalid_request"});
   const {data,error}=await admin.rpc("mudamid_request_password_recovery",{p_identifier:identifier});if(error){console.error("Recovery request RPC failed:",error.message);return reply(req,503,{error:"recovery_service_unavailable"});}return reply(req,200,{ticket:data?.ticket??null});
  }
  if(body.action==="confirm"){
   const ticket=typeof body.ticket==="string"?body.ticket.trim():"";if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(ticket))return reply(req,400,{error:"invalid_request"});
   const {error}=await admin.rpc("mudamid_confirm_password_recovery",{p_ticket:ticket});if(error){console.error("Recovery confirmation RPC failed:",error.message);return reply(req,503,{error:"recovery_service_unavailable"});}return reply(req,200,{success:true});
  }
  return reply(req,400,{error:"invalid_request"});
 }catch(error){console.error("Recovery request handler failed:",error);return reply(req,400,{error:"invalid_request"});}
});