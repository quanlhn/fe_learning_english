// Read-only verification of the completed migration (the one-time writer was retired).
const fs = require('fs');
const path = require('path');
const violations = [];
let controllers = 0;
function visit(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const file = path.join(directory, entry.name);
        if (entry.isDirectory()) visit(file);
        else if (file.endsWith('.component.ts')) {
            const source = fs.readFileSync(file, 'utf8');
            if (/data\/management\//.test(source)) controllers++;
            if (/from ['"][^'"]*data\/services\/learner\/(?!api-client)/.test(source)) violations.push(file);
        }
    }
}
visit('src/app/screen');
visit('src/app/lib');
console.log(JSON.stringify({ controllersUsingManagement: controllers, directDomainServiceImports: violations }));
if (violations.length) process.exitCode = 1;
