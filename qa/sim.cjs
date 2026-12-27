const fs=require('fs'),vm=require('vm')
vm.runInNewContext(fs.readFileSync("src/rules.js","utf8")+"\n"+fs.readFileSync("src/post.js","utf8")+"\n"+fs.readFileSync("qa/sim.js","utf8"),{assert:require('node:assert/strict'),console})
