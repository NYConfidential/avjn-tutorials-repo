import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const context = "docs/chatgpt/ai-context/";
const packagePath = "avjn-tutorials/package.json";
const contractPaths = [
    "avjn-tutorials/src/types/curriculum.ts",
    "avjn-tutorials/src/types/lesson.ts",
    "avjn-tutorials/src/types/assessment.ts",
    "avjn-tutorials/src/features/visuals/visualModel.ts",
    "avjn-tutorials/src/app/data/types.ts"
];
const BEGIN = "<!-- BEGIN GENERATED AI CONTEXT -->";
const END = "<!-- END GENERATED AI CONTEXT -->";

function semanticPath(path) {
    return /^(avjn-tutorials\/(src\/|docs\/|package-lock\.json$|vite\.config\.)|AvjnTutorials\.Api\/|database\/|api\/|\.github\/|CLAUDE\.md$)/.test(path)
        && !/\.(test|spec)\.[cm]?[jt]sx?$/.test(path)
        && !/\/(bin|obj|node_modules|dist)\//.test(path);
}

function render({paths,pkg,registry,contracts,review,baseline}) {
    const sorted=(items)=>[...items].sort();
    const safe=(s)=>String(s).replaceAll("\r"," ").replaceAll("\n"," ").replaceAll("|","\\|").replaceAll("`","'");
    const code=(s)=>"`"+safe(s)+"`";
    const rows=(obj)=>Object.entries(obj??{}).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>`- ${code(k)}: ${code(v)}`).join("\n")||"- None";
    const group=new Map();
    for(const p of paths){
        const m=p.match(/^avjn-tutorials\/src\/(features\/[^/]+|components(?:\/[^/]+(?=\/))?|app(?:\/data)?|types)\//);
        if(!m||/\.(test|spec)\.[cm]?[jt]sx?$/.test(p))continue;
        const k=m[1];group.set(k,(group.get(k)??0)+1);
    }
    const counts=sorted(group.keys()).map(k=>`| ${code("avjn-tutorials/src/"+k+"/")} | ${group.get(k)} |`).join("\n");
    const registryRows=registry.map(t=>`| ${safe(t.id)} | ${safe(t.title)} | ${[t.staticOnly?"staticOnly":"",t.topicPractice?"topicPractice":""].filter(Boolean).join(", ")||"Default"} |`).join("\n");
    const contentRows=registry.map(t=>{const prefix="avjn-tutorials/public/content/"+t.id+"/";const n=(dir)=>paths.filter(p=>p.startsWith(prefix+dir+"/")&&p.endsWith(".json")).length;return `| ${safe(t.id)} | ${n("lessons")} | ${n("quizzes")} | ${n("interview")} |`;}).join("\n");
    const declarations=Object.entries(contracts).map(([p,source])=>{const names=[...source.matchAll(/^\s*export\s+(?:declare\s+)?(?:interface|type|class|enum)\s+([A-Za-z_$][\w$]*)/gm)].map(m=>m[1]);return `- ${code(p)}: ${sorted(names).map(code).join(", ")||"No named declarations detected"}`;}).join("\n");
    const reviewText=review.length?`**Semantic review required** — ${review.length} changed input(s) since the manual baseline. Generated facts are current, but architectural/contract prose is not certified.\n\n${review.map(x=>`- ${code(x.path)} — ${x.sha?code(x.sha):"deleted"}`).join("\n")}`:"No monitored semantic changes detected since the manual baseline.";
    return {
        "INDEX.md":`## Generated knowledge status\n\nManual review baseline: ${code(baseline)}.\n\n${reviewText}\n\nRun the refresh/check commands from the application directory. Generated sections are factual inventories, not semantic review. Only an authorized reviewer can advance the manual baseline after checking affected prose.`,
        "ARCHITECTURE.md":`## Generated runtime dependency inventory\n\nFrom avjn-tutorials/package.json:\n\n${rows(pkg.dependencies)}\n\nThis inventory does not infer dependency relationships or certify architecture.`,
        "SOURCE-CODE-MAP.md":`## Generated frontend directory inventory\n\nCounts exclude colocated test/spec files. Each directory is grouped at its listed level.\n\n| Path | Files |\n| --- | ---: |\n${counts||"| None | 0 |"}`,
        "DATA-CONTRACTS.md":`## Generated contract declaration index\n\nNames detected in exported TypeScript declarations (not a schema parser):\n\n${declarations}\n\n### Tutorial content inventory\n\n| Tutorial | Lesson JSON files | Quiz JSON files | Interview JSON files |\n| --- | ---: | ---: | ---: |\n${contentRows}`,
        "DEVELOPMENT-STATE.md":`## Generated tutorial registry and commands\n\n| ID | Title | Flags |\n| --- | --- | --- |\n${registryRows}\n\n### npm commands\n\n${rows(Object.fromEntries(Object.entries(pkg.scripts??{}).filter(([,v])=>v)))}\n\n### Tooling dependencies\n\n${rows(pkg.devDependencies)}`
    };
}

function replaceGenerated(original,section) {
    const normalized=original.replace(/\r\n/g,"\n");
    const block=`${BEGIN}\n${section}\n${END}\n`;
    const start=normalized.indexOf(BEGIN),end=normalized.indexOf(END);
    if(start<0&&end<0)return normalized.trimEnd()+"\n\n"+block;
    if(start<0||end<start||normalized.indexOf(BEGIN,start+BEGIN.length)>=0||normalized.indexOf(END,end+END.length)>=0)throw Error("Invalid generated markers");
    const after=end+END.length;
    return normalized.slice(0,start)+block+normalized.slice(after+(normalized[after]==="\n"?1:0));
}

function dependencySignature(p){return JSON.stringify([p.dependencies??{},p.devDependencies??{},p.peerDependencies??{},p.optionalDependencies??{}].map(obj=>Object.entries(obj).sort(([a],[b])=>a<b?-1:a>b?1:0)));}

function gitBlob(buffer) {
    return createHash("sha1").update("blob " + buffer.length + "\0").update(buffer).digest("hex");
}

function splitNul(s) {
    return s.split("\0").filter(Boolean);
}

export function run(root, check = false, log = console.log) {
    const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    const read = (p) => readFileSync(join(root,p),"utf8");
    const readJson = (p) => JSON.parse(read(p));
    const index = read(context+"INDEX.md");
    const match = index.match(/^Analyzed source baseline: `([0-9a-f]{40})`/m);
    if(!match) throw Error("Missing manual review baseline in INDEX.md");
    const baseline = match[1];
    git("cat-file","-e",baseline+"^{commit}");
    const paths = [...new Set(splitNul(git("ls-files","-z","--cached","--others","--exclude-standard")))]
        .filter(p=>existsSync(join(root,p))&&statSync(join(root,p)).isFile()).sort();
    const known = new Set(paths);
    const candidates = new Set([...splitNul(git("diff","--no-renames","--name-only","-z",baseline,"--")), ...splitNul(git("ls-files","-z","--others","--exclude-standard"))]);
    const review = [...candidates].filter(semanticPath).sort().map(path=>{
        const sha = known.has(path)?git("hash-object","--path="+path,"--",path).trim():null;
        return {path,sha};
    });
    const pkg = readJson(packagePath);
    const basePkg = JSON.parse(git("show",baseline+":"+packagePath));
    if(dependencySignature(pkg)!==dependencySignature(basePkg)){
        review.push({path:packagePath,sha:gitBlob(Buffer.from(dependencySignature(pkg)))});
        review.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
    }
    const registry = readJson("avjn-tutorials/src/app/tutorials.json");
    const contracts = Object.fromEntries(contractPaths.map(p=>[p,known.has(p)?read(p):""]));
    const generated = render({paths,pkg,registry,contracts,review,baseline});
    const changes = [];
    for(const [name,section] of Object.entries(generated)){
        const path=context+name;
        const original=read(path);
        const updated=replaceGenerated(original,section);
        if(original.replace(/\r\n/g,"\n")!==updated)changes.push({path,updated});
    }
    // Validate every document before writing any file. Never write project instructions.
    if(!check)for(const {path,updated} of changes)writeFileSync(join(root,path),updated,"utf8");
    for(const {path} of changes)log((check?"Stale: ":"Updated: ")+path);
    if(!changes.length)log("Generated knowledge is current.");
    if(review.length)log("Semantic review required: "+review.length+" input(s). See INDEX.md; manual baseline unchanged.");
    return check?(changes.length?1:review.length?2:0):0;
}

if(process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]){
    try{
        const args=process.argv.slice(2);
        if(args.length>1||(args.length===1&&args[0]!=="--check"))throw Error("Usage: refresh-context.mjs [--check]");
        const root=execFileSync("git",["rev-parse","--show-toplevel"],{cwd:dirname(fileURLToPath(import.meta.url)),encoding:"utf8"}).trim();
        process.exitCode=run(root,args[0]==="--check");
    }catch(error){console.error(error.message);process.exitCode=1;}
}
