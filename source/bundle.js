require('esbuild').buildSync({entryPoints:['fhe.mjs'],external:['node:*'],bundle:true,format:'esm',outfile:'../public/sdk.js',define:{'process.env.NODE_ENV':'"production"'}})
