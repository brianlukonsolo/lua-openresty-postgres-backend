const project = window.PROJECT;
const form = document.getElementById('demo-form');
const output = document.getElementById('demo-output');
const statusLine = document.getElementById('demo-status');
const button = document.getElementById('run-demo');
const value = id => document.getElementById('demo-' + id)?.value || '';
async function digest(text) {
  if (!crypto.subtle) throw new Error('This calculation needs HTTPS or localhost with Web Crypto support.');
  const bytes = new TextEncoder().encode(text);
  return new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
}
function walkForbidden(input, path='', found=[]) {
  if (!input || typeof input !== 'object') return found;
  for (const [key, child] of Object.entries(input)) {
    const name = path ? path + '.' + key : key;
    if (['password','ssn','credit_card'].includes(key)) found.push(name);
    walkForbidden(child,name,found);
  }
  return found;
}
async function inspect() {
  switch (project.demo) {
    case 'allocate': {
      const name=value('placeholder').trim();
      if(!name)throw new Error('Enter a placeholder name.');
      const bytes=await digest(value('seed'));
      return {preview:'Explicit demo seed, not an issued credential',mapping:{[name]:btoa(String.fromCharCode(...bytes))},encoding:'SHA-256 bytes → Base64'};
    }
    case 'health': {
      const endpoint=value('endpoint');
      if(endpoint==='/actuator/health')return {preview:true,endpoint,sample:{status:'UP'},note:'The checked-in custom indicator always returns UP.'};
      if(endpoint==='/actuator/prometheus')return 'ILLUSTRATIVE SCRAPE TEXT — NOT LIVE METRICS\n\n# HELP jvm_memory_used_bytes Example only\n# TYPE jvm_memory_used_bytes gauge\njvm_memory_used_bytes{area="heap",id="demo"} 1048576';
      return {preview:true,endpoint,sample:{},note:'No custom info contributor is shown in this small example.'};
    }
    case 'guard': {
      const raw=value('payload');
      const bytes=new TextEncoder().encode(raw).length;
      if(bytes>32768)return {preview:true,decision:'rejected',sample_status:413,reason:'JSON payload too large',bytes,max_payload_bytes:32768};
      let payload;
      try{payload=JSON.parse(raw);}catch{return {preview:true,decision:'rejected',sample_status:400,reason:'Invalid JSON payload'};}
      if(!payload||typeof payload!=='object')return {preview:true,decision:'rejected',sample_status:400,reason:'Expected a JSON object for this sample'};
      const missing=['customer_id','action'].filter(key=>!Object.hasOwn(payload,key));
      const forbidden=walkForbidden(payload);
      return {preview:true,decision:missing.length||forbidden.length?'rejected':'accepted',missing_required_fields:missing,forbidden_paths:forbidden,bytes,scope:'POST /guarded JSON body subset; no Kong request was made'};
    }
    case 'lapis': {
      const route=value('endpoint');
      if(route==='/')return {preview:true,handler_return:'Welcome to Lapis <runtime version>',note:'Version text is provided by the actual Lapis runtime.'};
      if(route==='/json_module')return {preview:true,handler_return:{status:200,content_type:'application/json',json:JSON.stringify({version:'1.0',description:'Utility functions for handling json data and converting between json and Lua tables'})}};
      return {preview:true,handler_return:{status:200,content_type:'application/json',json:JSON.stringify({healthcheck:'ok'})},note:'This shows the source-level return table, not a measured HTTP response or database health check.'};
    }
    case 'route': {
      const method=value('method').toUpperCase();
      const raw=value('path');
      const path=raw.match(/^[^?#]+/)?.[0];
      if(!path||!path.startsWith('/'))throw new Error('Use an absolute request path beginning with /.');
      const found=method==='GET'&&['/','/health'].includes(path);
      return {preview:true,lookup:{method,path},status:found?200:404,body:!found?'404 Not Found':path==='/health'?{status:'UP'}:'Welcome to the Lua API Template!'};
    }
    case 'stores': {
      const artifact=value('artifact');
      if(artifact==='keystore')return {preview:true,role:'Server identity',artifact:'microservice-keystore.jks',configured_type:'PKCS12',config:'server.ssl.key-store',purpose:'The local private key and certificate chain presented by the HTTPS listener.'};
      if(artifact==='truststore')return {preview:true,role:'Trust anchors',artifact:'microservice-truststore.jks',config:'javax.net.ssl.trustStore (Docker JVM argument)',purpose:'Local CA certificates trusted by outgoing Java TLS connections; not a private-key store.'};
      if(artifact==='controller')return {preview:true,entry:'/test-wiremock',upstream:'https://wiremock:9091/test-endpoint',client:'RestTemplate',connect_timeout_seconds:10,read_timeout_seconds:10};
      return {preview:true,role:'Local test certificate authority',source:'certs/generate-certs.sh',purpose:'Creates and signs the demonstration certificate material. This page never reads or generates key material.'};
    }
    case 'proxy': {
      const raw=value('path');
      if(!raw.startsWith('/')||raw.startsWith('//'))throw new Error('Use a path beginning with one /, not a full destination URL.');
      const parsed=new URL(raw,'https://preview.invalid');
      const paths=[['/forward/request','request'],['/forward/response','response'],['/saml/instance/sso','request'],['/saml/instance/acs','response']];
      let suffix=parsed.pathname,branch='default request',entry=null;
      for(const [prefix,type] of paths){if(parsed.pathname===prefix||parsed.pathname.startsWith(prefix+'/')){suffix=parsed.pathname.slice(prefix.length)||'/';branch=type;entry=prefix;break;}}
      return {preview:true,branch,matched_entry:entry,suffix,example_destination:'http://demo-request-logger:18080'+suffix+parsed.search,request_sent:false,note:'Both branches use the demo logger in docker-compose.demo.yml.'};
    }
    case 'saml': {
      const override=value('override').trim(),acs=value('acs'),issuer=value('issuer').trim();
      if(override)return {preview:true,destination:override,selected_by:'ACS_OVERRIDE',form_submitted:false};
      if(acs)return {preview:true,destination:acs,selected_by:'AssertionConsumerServiceURL',form_submitted:false};
      if(issuer)return {preview:true,destination:issuer,selected_by:'Issuer fallback',form_submitted:false};
      throw new Error('The source rejects a request with no override, ACS URL, or Issuer.');
    }
    case 'digest': {
      const bytes=await digest(value('text'));
      return {preview:'Local UTF-8 SHA-256',digest:Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join(''),digest_bytes:bytes.length,hex_characters:bytes.length*2};
    }
    case 'certificate': {
      const text=value('text').trim();
      if(!text)throw new Error('Enter the synthetic formatting sample.');
      if(/PRIVATE KEY/.test(text))throw new Error('Use a synthetic or public certificate sample, not a private key.');
      const lines=[];for(let i=0;i<text.length;i+=64)lines.push(text.slice(i,i+64));
      return '-----BEGIN CERTIFICATE-----\n'+lines.join('\n')+'\n-----END CERTIFICATE-----\n\nFORMATTING ONLY: no ASN.1 parsing, signature verification, or trust validation.';
    }
    default:throw new Error('Unknown browser demonstration.');
  }
}
async function run(event) {
  event?.preventDefault();button.disabled=true;statusLine.textContent='Inspecting locally…';
  try{const result=await inspect();output.textContent=typeof result==='string'?result:JSON.stringify(result,null,2);statusLine.textContent='Browser preview complete. No network request or backend action was performed.';}
  catch(error){output.textContent='Input could not be previewed: '+error.message;statusLine.textContent='Edit the sample and try again.';}
  finally{button.disabled=false;}
}
form.addEventListener('submit',run);
document.getElementById('copy-start').addEventListener('click',async event=>{try{await navigator.clipboard.writeText(document.getElementById('start-code').textContent);event.currentTarget.textContent='Copied ✓';}catch{event.currentTarget.textContent='Select the commands to copy';}});
run();
