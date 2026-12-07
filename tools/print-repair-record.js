'use strict';
const {withChrome, settle} = require('../design/cdp.js');
const {pathToFileURL} = require('url');
const fs = require('fs');
const path = require('path');
const reports = path.resolve(__dirname,'../reports');
(async () => {
  await withChrome(async send => {
    await send('Page.enable');
    await send('Page.navigate',{url:pathToFileURL(path.join(reports,'repair-record.html')).href});
    await settle(450);
    const {result} = await send('Runtime.evaluate',{expression:'(async()=>{document.documentElement.dataset.theme="light";document.querySelectorAll("a[href]").forEach(a=>{const h=a.getAttribute("href");if(h.startsWith("/"))a.href="https://carlostoledo.co"+h;});await document.fonts.ready;return document.querySelectorAll("#rr-case option").length})()',awaitPromise:true});
    if (result.value!==3) throw Error('The print source is incomplete');
    const pdf = await send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false});
    fs.writeFileSync(path.join(reports,'repair-record.pdf'),Buffer.from(pdf.data,'base64'));
  });
})().catch(err=>{console.error(err);process.exitCode=1;});
