const assert = require('node:assert');
const { analyzePowerShellText } = require('./src/rules');

const sample = `
# Safe comment: Connect-MsolService
Connect-MsolService
$pw = ConvertTo-SecureString "SuperSecret123!" -AsPlainText -Force
Remove-MgUser -UserId "test@example.com"
`;

const found = analyzePowerShellText(sample);
assert.strictEqual(found.length, 3, `Expected 3 findings, got ${found.length}`);
console.log('VS Code Guard rules test PASSED:', found.map((f) => `${f.severity}: ${f.matched}`));
