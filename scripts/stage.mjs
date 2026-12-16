import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const dir=resolve('dist');
const revision=process.env.GITHUB_SHA??'local';
if(!/^(?:local|[a-f0-9]{40})$/.test(revision))throw Error('Invalid build revision');
await rm(dir,{recursive:true,force:true});
await mkdir(dir,{recursive:true});
const entries=[
  'index.html','studio.css','art','components','docs','sitemap.xml','robots.txt',
  'README.md','LICENSE','SECURITY.md','SUPPORT.md','CONTRIBUTING.md',
  'MAINTAINERS.md','CODE_OF_CONDUCT.md','CHANGELOG.md','TEMPLATE.md',
];
for(const name of entries) await cp(name,resolve(dir,name),{
  recursive:true,filter:path=>!/(?:^|\/)test(?:\/|$)|\.test\.js$|\.d\.ts$/.test(path),
});
await writeFile(resolve(dir,'revision.txt'),revision+'\n');
await writeFile(resolve(dir,'.nojekyll'),'');
