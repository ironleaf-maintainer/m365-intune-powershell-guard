const DEPRECATED_RULES = [
  { pattern: /\bConnect-MsolService\b/gi, message: "Deprecated MSOnline cmdlet. Migrate to Connect-MgGraph (Microsoft.Graph).", severity: "error" },
  { pattern: /\bGet-MsolUser\b/gi, message: "Deprecated MSOnline cmdlet. Use Get-MgUser instead.", severity: "error" },
  { pattern: /\bConnect-AzureAD\b/gi, message: "Deprecated AzureAD module. Use Connect-MgGraph instead.", severity: "error" },
  { pattern: /\bGet-AzureADUser\b/gi, message: "Deprecated AzureAD module. Use Get-MgUser instead.", severity: "error" },
  { pattern: /\b(Remove-MgUser|Remove-MgGroup|Remove-MgDeviceManagementManagedDevice|Wipe-MgDeviceManagementManagedDevice)\b/gi, message: "Destructive Graph mutation detected — consider guarding with SupportsShouldProcess / -WhatIf.", severity: "warning" },
  { pattern: /ConvertTo-SecureString\s+["'][^"']{4,}["']\s+-AsPlainText/gi, message: "Hardcoded plaintext credential in script — pull from secret vault or interactive prompt.", severity: "error" }
];

function analyzePowerShellText(text) {
  const findings = [];
  const lines = text.split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (/^\s*#/.test(line)) return;
    for (const rule of DEPRECATED_RULES) {
      rule.pattern.lastIndex = 0;
      let match;
      while ((match = rule.pattern.exec(line)) !== null) {
        findings.push({
          line: idx,
          startCol: match.index,
          endCol: match.index + match[0].length,
          severity: rule.severity,
          message: rule.message,
          matched: match[0]
        });
      }
    }
  });
  return findings;
}

module.exports = { analyzePowerShellText };
