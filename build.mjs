/* node build.mjs : joins the numbered parts of src/ into offroad.html. index.html (the page around both games) and rally.html (Snow Rally, untouched) are not built */
import fs from 'node:fs';
const dir=new URL('./src/',import.meta.url),parts=fs.readdirSync(dir).filter(f=>/^\d+-/.test(f)).sort((a,b)=>parseInt(a)-parseInt(b));
const out=parts.map(f=>fs.readFileSync(new URL(f,dir),'utf8')).join('\n').trimEnd()+'\n</script>\n</body>\n</html>\n';
fs.writeFileSync(new URL('./offroad.html',import.meta.url),out);console.log(parts.length+' parts, '+out.length+' characters');
