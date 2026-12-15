import { build } from 'esbuild';
import { mkdir, copyFile, rm, writeFile } from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});await mkdir('dist');
for(const path of ['index.html','style.css','tracks.js','app.js','icon-192.png','icon-512.png'])await copyFile(path,`dist/${path}`);
await build({entryPoints:['activity.js'],outfile:'dist/activity.bundle.js',bundle:true,format:'esm',platform:'browser',target:['es2020'],minify:true});
await writeFile('dist/.nojekyll','');
