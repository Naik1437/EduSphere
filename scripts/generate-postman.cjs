const fs=require('node:fs');
const YAML=require('yaml');
const spec=YAML.parse(fs.readFileSync('docs/openapi.yaml','utf8'));
const item=[];
for(const [route,operations] of Object.entries(spec.paths)) for(const [method,operation] of Object.entries(operations)) {
  const example=operation.requestBody?.content?.['application/json']?.example;
  const request={method:method.toUpperCase(),header:[],url:`{{baseUrl}}${route.replace(/\{([^}]+)\}/g,':$1')}`};
  if(example){request.header.push({key:'Content-Type',value:'application/json'});request.body={mode:'raw',raw:JSON.stringify(example,null,2)}}
  if(!operation.security) request.auth={type:'noauth'};
  item.push({name:`${method.toUpperCase()} ${route}`,request});
}
fs.writeFileSync('docs/EduSphere.postman_collection.json',JSON.stringify({info:{name:'EduSphere API',schema:'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',description:'Set token and path parameters. Local sandbox calls do not use real providers.'},variable:[{key:'baseUrl',value:'http://localhost:4000'},{key:'token',value:''}],auth:{type:'bearer',bearer:[{key:'token',value:'{{token}}',type:'string'}]},item},null,2)+'\n');
