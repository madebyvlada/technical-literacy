import { request as httpsRequest } from "node:https";
import { rootCertificates } from "node:tls";

// Only the two official GigaChat origins use the additional trust anchor.
export const serverTransport: typeof fetch = async (input, init) => {
  const url = new URL(String(input));
  if (!["https://ngw.devices.sberbank.ru:9443","https://api.giga.chat"].includes(url.origin)) {
    throw Error("Unexpected provider origin");
  }
  const certificate = process.env.GIGACHAT_CA_PEM?.trim();
  if (!certificate) throw Error("Missing provider CA");
  return new Promise<Response>((resolve,reject)=>{
    const req=httpsRequest(url,{
      method:init?.method ?? "GET", signal:init?.signal ?? undefined,
      headers:Object.fromEntries(new Headers(init?.headers).entries()),
      ca:[...rootCertificates,certificate],rejectUnauthorized:true,
    },response=>{
      const chunks:Buffer[]=[];
      let bytes=0;
      response.on("error",reject);
      response.on("data",(chunk:Buffer)=>{
        bytes+=chunk.length;
        if(bytes>65536)response.destroy(Error("Provider response too large"));
        else chunks.push(chunk);
      });
      response.on("end",()=>resolve(new Response(Buffer.concat(chunks).toString(),{
        status:response.statusCode===200?200:502,
      })));
    });
    req.on("error",reject);
    req.end(init?.body==null?undefined:String(init.body));
  });
};
