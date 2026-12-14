# M365 & Intune PowerShell Safety Guard (VS Code Extension)

Real-time VS Code diagnostics for Microsoft 365 & Intune PowerShell scripts:
- Flags deprecated `MSOnline` & `AzureAD` cmdlets with modern `Microsoft.Graph` replacements.
- Warns on unguarded destructive Microsoft Graph / Intune mutations (`Remove-MgUser`, `Wipe-MgDeviceManagementManagedDevice`, etc.).
- Catches hardcoded plaintext credentials (`ConvertTo-SecureString ... -AsPlainText`).

## Install from `.vsix`
Download the latest `.vsix` from **Releases** and run:
```bash
code --install-extension m365-intune-powershell-guard-0.1.0.vsix
```

## Pro Workspace Audit & Full M365 Automation Kit
Grab the companion **Microsoft 365 New-Starter & Leaver Automation Kit** (6 tested Graph scripts + checklists + templates) on Gumroad:
https://ginorangita.gumroad.com/l/m365-starter-leaver-kit
