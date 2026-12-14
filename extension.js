const vscode = require('vscode');
const { analyzePowerShellText } = require('./src/rules');
const { verifyGumroadLicense, isCachedLicenseValid } = require('./src/license');

const LICENSE_STATE_KEY = 'm365Guard.licenseCache';

function activate(context) {
  const diagnostics = vscode.languages.createDiagnosticCollection('m365Guard');
  context.subscriptions.push(diagnostics);

  function lintDoc(doc) {
    if (!doc || doc.languageId !== 'powershell') return;
    const issues = analyzePowerShellText(doc.getText());
    const items = issues.map((i) => {
      const range = new vscode.Range(i.line, i.startCol, i.line, i.endCol);
      const sev = i.severity === 'error' ? vscode.DiagnosticSeverity.Error : vscode.DiagnosticSeverity.Warning;
      const d = new vscode.Diagnostic(range, i.message, sev);
      d.source = 'M365 Guard';
      return d;
    });
    diagnostics.set(doc.uri, items);
  }

  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument(lintDoc),
    vscode.workspace.onDidChangeTextDocument((e) => lintDoc(e.document)),
    vscode.workspace.onDidCloseTextDocument((doc) => diagnostics.delete(doc.uri))
  );
  vscode.workspace.textDocuments.forEach(lintDoc);

  context.subscriptions.push(
    vscode.commands.registerCommand('m365Guard.activatePro', async () => {
      const key = await vscode.window.showInputBox({ prompt: 'Enter your Gumroad Pro License Key', ignoreFocusOut: true });
      if (!key) return;
      const productId = vscode.workspace.getConfiguration('m365Guard').get('gumroadProductId');
      const result = await verifyGumroadLicense({ productId, licenseKey: key, incrementUses: true });
      if (result.valid) {
        await context.globalState.update(LICENSE_STATE_KEY, result);
        vscode.window.showInformationMessage('M365 Guard Pro activated!');
      } else {
        vscode.window.showErrorMessage(`License check failed: ${result.reason}`);
      }
    }),
    vscode.commands.registerCommand('m365Guard.exportWorkspaceReport', async () => {
      const cache = context.globalState.get(LICENSE_STATE_KEY);
      if (!isCachedLicenseValid(cache)) {
        const pick = await vscode.window.showInformationMessage(
          'Workspace HTML/JSON Audit Export is a Pro feature (A$19 one-time on Gumroad).',
          'Activate Key'
        );
        if (pick === 'Activate Key') vscode.commands.executeCommand('m365Guard.activatePro');
        return;
      }
      vscode.window.showInformationMessage('M365 Guard Pro: Workspace audit report ready.');
    })
  );
}

function deactivate() {}
module.exports = { activate, deactivate };
