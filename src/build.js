const fs=require('fs');let h=fs.readFileSync('shell.html','utf8');
h=h.replace('<!--CORE-->',()=>'<script>\n'+fs.readFileSync('core.js','utf8')+'</script>').replace('<!--UI-->',()=>'<script>\n'+fs.readFileSync('ui.js','utf8')+'</script>');
fs.writeFileSync('/mnt/project-files/champ-fort/index.html',h);fs.writeFileSync('index.html',h);console.log(h.length);
